import Startup from '../models/Startup.js';
import Founder from '../models/Founder.js';
import { rankRecommendations, calculateMatchScore } from '../services/matchingService.js';
import UserProfile from '../models/UserProfile.js';
import { AppError } from '../middleware/errorHandler.js';

function getMatchLabel(score) {
  if (score >= 80) return 'Excellent Match';
  if (score >= 65) return 'Good Match';
  if (score >= 45) return 'Potential Match';
  return 'Low Match';
}

export const searchStartups = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 12,
      search = '',
      industries = '',
      locations = '',
      roles = '',
      sortBy = 'matchScore',
      minScore = 0
    } = req.query;

    const query = {};

    if (search) {
      query.$text = { $search: search };
    }

    if (industries) {
      query.industry = { $in: industries.split(',').map(i => i.trim()) };
    }

    if (locations) {
      query.location = { $in: locations.split(',').map(l => l.trim()) };
    }

    // Filter by required skills if provided
    if (roles) {
      const skillList = roles.split(',').map(s => s.trim().toLowerCase());
      query.$or = [
        { 'openRoles.requiredSkills': { $in: skillList } },
        { 'openRoles.preferredSkills': { $in: skillList } },
        { companyTechnologies: { $in: skillList } },
        { tags: { $in: skillList } }
      ];
    }

    const startups = await Startup.find(query)
      .limit(parseInt(limit) * 2) // Fetch more for ranking
      .skip((parseInt(page) - 1) * parseInt(limit))
      .lean();

    const total = await Startup.countDocuments(query);

    const founders = await Founder.find({
      startup: { $in: startups.map(s => s._id) }
    }).lean();

    let results = startups;

    if (req.user) {
      const profile = await UserProfile.findOne({ user: req.user._id }).lean();
      if (profile) {
        results = rankRecommendations(profile, startups, founders);
      }
    }

    // Filter by minimum match score
    if (minScore > 0) {
      results = results.filter(r => r.overallMatchScore >= parseInt(minScore));
    }

    // Apply sorting
    if (sortBy === 'name') {
      results.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    } else if (sortBy === 'location') {
      results.sort((a, b) => (a.location || '').localeCompare(b.location || ''));
    } else if (sortBy === 'industry') {
      results.sort((a, b) => (a.industry || '').localeCompare(b.industry || ''));
    } else if (sortBy === 'lowest') {
      results.sort((a, b) => (a.overallMatchScore || 0) - (b.overallMatchScore || 0));
    } else {
      // default: highest match first
      results.sort((a, b) => (b.overallMatchScore || 0) - (a.overallMatchScore || 0));
    }

    // Add match labels
    results = results.map(r => ({
      ...r,
      matchLabel: getMatchLabel(r.overallMatchScore || 0)
    }));

    res.json({
      success: true,
      data: results,
      startups: results,
      total,
      totalPages: Math.ceil(total / parseInt(limit)),
      page: parseInt(page)
    });
  } catch (error) {
    next(error);
  }
};

export const getStartupById = async (req, res, next) => {
  try {
    const startup = await Startup.findById(req.params.id).lean();
    if (!startup) {
      return next(new AppError('Startup not found', 404));
    }

    const founder = await Founder.findOne({ startup: startup._id }).lean();

    let matchData = null;
    if (req.user) {
      const profile = await UserProfile.findOne({ user: req.user._id }).lean();
      if (profile) {
        matchData = calculateMatchScore(profile, startup, founder);
      }
    }

    res.json({
      success: true,
      data: {
        ...startup,
        founder,
        match: matchData ? { ...matchData, matchLabel: getMatchLabel(matchData.overallMatchScore) } : null
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getFounderById = async (req, res, next) => {
  try {
    const founder = await Founder.findOne({ startup: req.params.id }).lean();
    if (!founder) {
      return next(new AppError('Founder not found', 404));
    }

    const startup = await Startup.findById(founder.startup).lean();

    let matchData = null;
    if (req.user) {
      const profile = await UserProfile.findOne({ user: req.user._id }).lean();
      if (profile) {
        matchData = calculateMatchScore(profile, startup, founder);
      }
    }

    res.json({
      success: true,
      data: {
        ...founder,
        startup,
        match: matchData ? { ...matchData, matchLabel: getMatchLabel(matchData.overallMatchScore) } : null
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getRecommendations = async (req, res, next) => {
  try {
    if (!req.user) {
      return next(new AppError('Authentication required', 401));
    }

    const profile = await UserProfile.findOne({ user: req.user._id }).lean();
    if (!profile || !profile.isComplete) {
      return res.json({
        success: true,
        data: [],
        message: 'Complete your profile to get personalized recommendations',
        profileCompletion: false
      });
    }

    const {
      page = 1,
      limit = 10,
      industries,
      locations,
      roles,
      search = '',
      minScore = 0,
      sortBy = 'matchScore'
    } = req.query;

    const query = {};
    if (search) query.$text = { $search: search };
    if (industries) query.industry = { $in: industries.split(',').map(i => i.trim()) };
    if (locations) query.location = { $in: locations.split(',').map(l => l.trim()) };
    if (roles) {
      const skillList = roles.split(',').map(s => s.trim().toLowerCase());
      query.$or = [
        { 'openRoles.requiredSkills': { $in: skillList } },
        { 'openRoles.preferredSkills': { $in: skillList } },
        { companyTechnologies: { $in: skillList } },
        { tags: { $in: skillList } }
      ];
    }

    const startups = await Startup.find(query).limit(200).lean();
    const founders = await Founder.find({
      startup: { $in: startups.map(s => s._id) }
    }).lean();

    let recommendations = rankRecommendations(profile, startups, founders);

    if (minScore > 0) {
      recommendations = recommendations.filter(r => r.overallMatchScore >= parseInt(minScore));
    }

    // Apply sorting
    if (sortBy === 'name') {
      recommendations.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    } else if (sortBy === 'location') {
      recommendations.sort((a, b) => (a.location || '').localeCompare(b.location || ''));
    } else if (sortBy === 'industry') {
      recommendations.sort((a, b) => (a.industry || '').localeCompare(b.industry || ''));
    } else if (sortBy === 'lowest') {
      recommendations.sort((a, b) => (a.overallMatchScore || 0) - (b.overallMatchScore || 0));
    } else {
      recommendations.sort((a, b) => (b.overallMatchScore || 0) - (a.overallMatchScore || 0));
    }

    // Add match labels
    recommendations = recommendations.map(r => ({
      ...r,
      matchLabel: getMatchLabel(r.overallMatchScore || 0)
    }));

    const start = (parseInt(page) - 1) * parseInt(limit);
    const paginated = recommendations.slice(start, start + parseInt(limit));

    res.json({
      success: true,
      data: paginated,
      total: recommendations.length,
      totalPages: Math.ceil(recommendations.length / parseInt(limit)),
      page: parseInt(page),
      avgMatchScore: recommendations.length > 0
        ? Math.round(recommendations.reduce((sum, r) => sum + (r.overallMatchScore || 0), 0) / recommendations.length)
        : 0,
      profileCompletion: true
    });
  } catch (error) {
    next(error);
  }
};