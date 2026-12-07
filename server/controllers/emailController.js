import Startup from '../models/Startup.js';
import Founder from '../models/Founder.js';
import UserProfile from '../models/UserProfile.js';
import EmailDraft from '../models/EmailDraft.js';
import Outreach from '../models/Outreach.js';
import { generatePersonalizedEmail, checkOllamaStatus } from '../services/ollamaService.js';
import { calculateMatchScore } from '../services/matchingService.js';
import { AppError } from '../middleware/errorHandler.js';

export const generateEmail = async (req, res, next) => {
  try {
    const { founderId, startupId } = req.body;

    if (!founderId && !startupId) {
      return next(new AppError('Founder ID or Startup ID required', 400));
    }

    const profile = await UserProfile.findOne({ user: req.user._id }).lean();
    if (!profile) {
      return next(new AppError('Complete your profile first', 400));
    }

    let founder, startup;

    if (founderId) {
      founder = await Founder.findById(founderId).lean();
      if (!founder) return next(new AppError('Founder not found', 404));
      startup = await Startup.findById(founder.startup).lean();
    } else {
      startup = await Startup.findById(startupId).lean();
      if (!startup) return next(new AppError('Startup not found', 404));
      founder = await Founder.findOne({ startup: startup._id }).lean();
    }

    if (!founder || !startup) {
      return next(new AppError('Founder or startup not found', 404));
    }

    const match = calculateMatchScore(profile, startup, founder);
    const commonalities = match.matchingReasons || match.matchReasons || [];

    const result = await generatePersonalizedEmail(profile, founder, startup, commonalities);

    res.json({
      success: true,
      data: {
        ...result,
        founder: { name: founder.name, role: founder.role, _id: founder._id },
        startup: { name: startup.name, industry: startup.industry, _id: startup._id },
        matchScore: match.overallMatchScore || match.matchScore,
        matchReasons: match.matchingReasons || match.matchReasons,
        matchBreakdown: match.matchBreakdown || match.breakdown
      }
    });
  } catch (error) {
    next(error);
  }
};

export const saveDraft = async (req, res, next) => {
  try {
    const { subject, body, founderId, startupId, matchScore, matchReasons, status = 'draft' } = req.body;

    if (!subject || !body) {
      return next(new AppError('Subject and body are required', 400));
    }

    let founderName, startupName;
    if (founderId) {
      const founder = await Founder.findById(founderId).lean();
      const startup = founder ? await Startup.findById(founder.startup).lean() : null;
      founderName = founder?.name;
      startupName = startup?.name;
    }

    const draft = await EmailDraft.create({
      user: req.user._id,
      subject,
      body,
      founderId,
      startupId,
      founderName,
      startupName,
      matchScore,
      matchReasons,
      status
    });

    // Auto-create associated outreach record so it appears in Outreach Tracker
    // Use the same status as the draft so the record appears with correct status
    await Outreach.create({
      user: req.user._id,
      startupId,
      founderId,
      emailDraftId: draft._id,
      subject,
      body,
      startupName,
      founderName,
      status
    });

    res.status(201).json({ success: true, data: draft });
  } catch (error) {
    next(error);
  }
};

export const getDrafts = async (req, res, next) => {
  try {
    const drafts = await EmailDraft.find({ user: req.user._id })
      .sort({ updatedAt: -1 })
      .lean();

    res.json({ success: true, data: drafts, drafts });
  } catch (error) {
    next(error);
  }
};

export const getDraft = async (req, res, next) => {
  try {
    const draft = await EmailDraft.findOne({ _id: req.params.id, user: req.user._id }).lean();
    if (!draft) {
      return next(new AppError('Draft not found', 404));
    }
    res.json({ success: true, data: draft });
  } catch (error) {
    next(error);
  }
};

export const updateDraft = async (req, res, next) => {
  try {
    const { subject, body, status } = req.body;
    const draft = await EmailDraft.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { subject, body, status, updatedAt: new Date() },
      { new: true, runValidators: true }
    ).lean();

    if (!draft) {
      return next(new AppError('Draft not found', 404));
    }

    // Update associated outreach record if status changed
    if (status) {
      await Outreach.findOneAndUpdate(
        { emailDraftId: draft._id, user: req.user._id },
        { $set: { status } }
      );
    }

    res.json({ success: true, data: draft });
  } catch (error) {
    next(error);
  }
};

export const deleteDraft = async (req, res, next) => {
  try {
    const draft = await EmailDraft.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!draft) {
      return next(new AppError('Draft not found', 404));
    }
    res.json({ success: true, message: 'Draft deleted' });
  } catch (error) {
    next(error);
  }
};

export const sendTestEmail = async (req, res, next) => {
  try {
    const draft = await EmailDraft.findOne({ _id: req.params.id, user: req.user._id }).lean();
    if (!draft) {
      return next(new AppError('Draft not found', 404));
    }

    const user = req.user;

    const { sendTestEmail: sendEmail } = await import('../services/emailService.js');
    const result = await sendEmail(user.email, draft.subject, draft.body);

    if (result.success) {
      // Update draft status
      await EmailDraft.findByIdAndUpdate(req.params.id, { status: 'testSent', testSentAt: new Date() });

      // Create or update associated outreach record
      await Outreach.findOneAndUpdate(
        { emailDraftId: draft._id, user: req.user._id },
        {
          $set: { status: 'testSent', testSentAt: new Date() },
          $setOnInsert: {
            startupId: draft.startupId,
            founderId: draft.founderId,
            subject: draft.subject,
            body: draft.body,
            startupName: draft.startupName,
            founderName: draft.founderName,
            status: 'draft'
          }
        },
        { upsert: true }
      );
    }

    res.json({ success: result.success, message: result.message, data: result });
  } catch (error) {
    next(error);
  }
};

export const getOllamaStatus = async (req, res, next) => {
  try {
    const status = await checkOllamaStatus();
    res.json({ success: true, data: status });
  } catch (error) {
    next(error);
  }
};