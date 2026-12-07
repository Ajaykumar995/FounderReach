import mongoose from 'mongoose';

const emailDraftSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  subject: {
    type: String,
    required: true,
    trim: true,
    maxlength: [200, 'Subject cannot exceed 200 characters']
  },
  body: {
    type: String,
    required: true,
    trim: true,
    maxlength: [5000, 'Body cannot exceed 5000 characters']
  },
  founderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Founder'
  },
  startupId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Startup'
  },
  founderName: { type: String, trim: true },
  startupName: { type: String, trim: true },
  matchScore: { type: Number, min: 0, max: 100 },
  matchReasons: [{ type: String }],
  status: {
    type: String,
    enum: ['draft', 'testSent', 'approved', 'sent', 'archived', 'planned'],
    default: 'draft'
  },
  testSentAt: { type: Date },
  generatedBy: {
    type: String,
    enum: ['ollama', 'fallback', 'manual'],
    default: 'manual'
  },
  usedFacts: { type: mongoose.Schema.Types.Mixed }
}, {
  timestamps: true
});

emailDraftSchema.index({ user: 1, updatedAt: -1 });
emailDraftSchema.index({ user: 1, status: 1 });

const EmailDraft = mongoose.model('EmailDraft', emailDraftSchema);
export default EmailDraft;