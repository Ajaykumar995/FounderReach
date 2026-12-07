import mongoose from 'mongoose';

const outreachSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  startupId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Startup'
  },
  founderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Founder'
  },
  emailDraftId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'EmailDraft'
  },
  startupName: { type: String, trim: true },
  founderName: { type: String, trim: true },
  subject: { type: String, trim: true },
  body: { type: String, trim: true },
  status: {
    type: String,
    enum: ['draft', 'testSent', 'planned', 'replied', 'archived'],
    default: 'draft'
  },
  notes: { type: String, trim: true, maxlength: [2000, 'Notes cannot exceed 2000 characters'] },
  followUpDate: { type: Date },
  testSentAt: { type: Date },
  sentAt: { type: Date },
  repliedAt: { type: Date }
}, {
  timestamps: true
});

outreachSchema.index({ user: 1, updatedAt: -1 });
outreachSchema.index({ user: 1, status: 1 });
outreachSchema.index({ user: 1, startupName: 'text', founderName: 'text', subject: 'text' });

const Outreach = mongoose.model('Outreach', outreachSchema);
export default Outreach;