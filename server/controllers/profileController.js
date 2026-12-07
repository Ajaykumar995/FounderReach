import UserProfile from '../models/UserProfile.js';
import { AppError } from '../middleware/errorHandler.js';
import pdfParse from 'pdf-parse';

const extractTextFromPdf = async (buffer) => {
  try {
    const data = await pdfParse(buffer);
    return data.text;
  } catch (error) {
    throw new AppError('Failed to parse PDF file', 400);
  }
};

const parseResumeText = (text) => {
  const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);

  const extracted = {
    skills: [],
    education: {},
    experience: [],
    projects: [],
    interests: []
  };

  const skillKeywords = [
    'javascript', 'typescript', 'python', 'java', 'c++', 'react', 'node', 'express',
    'mongodb', 'postgresql', 'sql', 'git', 'docker', 'aws', 'azure', 'gcp',
    'html', 'css', 'tailwind', 'nextjs', 'vue', 'angular', 'redux', 'graphql',
    'rest', 'api', 'microservices', 'kubernetes', 'ci/cd', 'jest', 'testing'
  ];

  for (const line of lines) {
    const lower = line.toLowerCase();

    if (lower.includes('skill') || lower.includes('tech')) {
      for (const skill of skillKeywords) {
        if (lower.includes(skill) && !extracted.skills.includes(skill)) {
          extracted.skills.push(skill);
        }
      }
    }

    if (lower.includes('education') || lower.includes('university') || lower.includes('college') || lower.includes('degree')) {
      if (!extracted.education.college && (lower.includes('university') || lower.includes('college') || lower.includes('institute'))) {
        extracted.education.college = line;
      }
      if (!extracted.education.degree && (lower.includes('b.tech') || lower.includes('btech') || lower.includes('bachelor') || lower.includes('master') || lower.includes('m.tech') || lower.includes('mtech'))) {
        extracted.education.degree = line;
      }
    }

    if (lower.includes('experience') || lower.includes('intern') || lower.includes('work')) {
      if (line.length > 20) {
        extracted.experience.push({ description: line });
      }
    }

    if (lower.includes('project')) {
      if (line.length > 15) {
        extracted.projects.push({ name: line.substring(0, 50), description: line });
      }
    }
  }

  return extracted;
};

export const uploadResume = async (req, res, next) => {
  try {
    if (!req.file) {
      return next(new AppError('No file uploaded', 400));
    }

    if (req.file.mimetype !== 'application/pdf') {
      return next(new AppError('Only PDF files are allowed', 400));
    }

    const text = await extractTextFromPdf(req.file.buffer);
    const extracted = parseResumeText(text);

    res.json({
      success: true,
      extracted,
      rawText: text.substring(0, 2000)
    });
  } catch (error) {
    next(error);
  }
};

function calculateProfileCompletion(profile) {
  const fields = [
    'fullName',
    'email',
    'education.degree',
    'education.college',
    'skills',
    'experience',
    'projects',
    'interests',
    'preferredRoles',
    'preferredLocations',
    'personalIntro'
  ];

  let completed = 0;
  for (const field of fields) {
    const value = field.split('.').reduce((obj, key) => obj?.[key], profile);
    if (Array.isArray(value) ? value.length > 0 : value) {
      completed++;
    }
  }

  return Math.round((completed / fields.length) * 100);
}

export const getProfile = async (req, res, next) => {
  try {
    const profile = await UserProfile.findOne({ user: req.user._id });
    if (!profile) {
      return res.json({ success: true, profile: null, profileCompletion: 0, isComplete: false });
    }
    const profileCompletion = calculateProfileCompletion(profile);
    res.json({ success: true, profile, profileCompletion, isComplete: profile.isComplete });
  } catch (error) {
    next(error);
  }
};

export const createOrUpdateProfile = async (req, res, next) => {
  try {
    const profileData = {
      user: req.user._id,
      ...req.body
    };

    if (req.body.skills && typeof req.body.skills === 'string') {
      profileData.skills = req.body.skills.split(',').map(s => s.trim()).filter(s => s);
    }
    if (req.body.interests && typeof req.body.interests === 'string') {
      profileData.interests = req.body.interests.split(',').map(s => s.trim()).filter(s => s);
    }
    if (req.body.preferredRoles && typeof req.body.preferredRoles === 'string') {
      profileData.preferredRoles = req.body.preferredRoles.split(',').map(s => s.trim()).filter(s => s);
    }
    if (req.body.preferredLocations && typeof req.body.preferredLocations === 'string') {
      profileData.preferredLocations = req.body.preferredLocations.split(',').map(s => s.trim()).filter(s => s);
    }

    const requiredFields = ['fullName', 'email', 'skills', 'preferredRoles'];
    const missing = requiredFields.filter(field => !profileData[field] || (Array.isArray(profileData[field]) && profileData[field].length === 0));

    if (missing.length === 0) {
      profileData.isComplete = true;
    }

    const profile = await UserProfile.findOneAndUpdate(
      { user: req.user._id },
      { $set: profileData },
      { new: true, upsert: true, runValidators: true }
    );

    res.json({ success: true, profile });
  } catch (error) {
    next(error);
  }
};

export const deleteProfile = async (req, res, next) => {
  try {
    await UserProfile.findOneAndDelete({ user: req.user._id });
    res.json({ success: true, message: 'Profile deleted' });
  } catch (error) {
    next(error);
  }
};