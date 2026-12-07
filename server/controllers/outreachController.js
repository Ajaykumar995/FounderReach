import Outreach from '../models/Outreach.js';
import EmailDraft from '../models/EmailDraft.js';
import { AppError } from '../middleware/errorHandler.js';

export const getOutreach = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = '',
      status = '',
      sortBy = 'updatedAt',
      sortOrder = 'desc'
    } = req.query;

    const query = { user: req.user._id };

    if (search) {
      query.$text = { $search: search };
    }

    if (status) {
      query.status = status;
    }

    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const records = await Outreach.find(query)
      .sort(sort)
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit))
      .lean();

    const total = await Outreach.countDocuments(query);

    res.json({
      success: true,
      data: records,
      records,
      total,
      totalPages: Math.ceil(total / parseInt(limit)),
      page: parseInt(page)
    });
  } catch (error) {
    next(error);
  }
};

export const createOutreach = async (req, res, next) => {
  try {
    const { startupId, founderId, emailDraftId, subject, body, startupName, founderName, status = 'draft', notes, followUpDate } = req.body;

    const outreach = await Outreach.create({
      user: req.user._id,
      startupId,
      founderId,
      emailDraftId,
      subject,
      body,
      startupName,
      founderName,
      status,
      notes,
      followUpDate: followUpDate ? new Date(followUpDate) : null
    });

    if (emailDraftId) {
      await EmailDraft.findByIdAndUpdate(emailDraftId, { status: 'approved' });
    }

    res.status(201).json({ success: true, data: outreach });
  } catch (error) {
    next(error);
  }
};

export const updateOutreach = async (req, res, next) => {
  try {
    const { status, notes, followUpDate, subject, body } = req.body;

    const updateData = {};
    if (status) updateData.status = status;
    if (notes !== undefined) updateData.notes = notes;
    if (followUpDate) updateData.followUpDate = new Date(followUpDate);
    if (subject) updateData.subject = subject;
    if (body) updateData.body = body;

    if (status === 'replied') updateData.repliedAt = new Date();
    if (status === 'testSent') updateData.testSentAt = new Date();

    const outreach = await Outreach.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      updateData,
      { new: true, runValidators: true }
    ).lean();

    if (!outreach) {
      return next(new AppError('Outreach record not found', 404));
    }

    res.json({ success: true, data: outreach });
  } catch (error) {
    next(error);
  }
};

export const deleteOutreach = async (req, res, next) => {
  try {
    const outreach = await Outreach.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!outreach) {
      return next(new AppError('Outreach record not found', 404));
    }
    res.json({ success: true, message: 'Outreach record deleted' });
  } catch (error) {
    next(error);
  }
};

export const getOutreachStats = async (req, res, next) => {
  try {
    const stats = await Outreach.aggregate([
      { $match: { user: req.user._id } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    const result = {
      draft: 0,
      testSent: 0,
      planned: 0,
      replied: 0,
      archived: 0
    };

    stats.forEach(s => {
      result[s._id] = s.count;
    });

    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};