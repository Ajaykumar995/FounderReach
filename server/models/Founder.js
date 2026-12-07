import mongoose from 'mongoose';

const sourceUrlSchema = new mongoose.Schema({
  field: { type: String, required: true },
  url: { type: String, required: true },
  accessedAt: { type: Date, default: Date.now }
}, { _id: false });

const founderSchema = new mongoose.Schema({
  startup: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Startup',
    required: true
  },
  name: {
    type: String,
    trim: true
  },
  role: {
    type: String,
    trim: true
  },
  bio: {
    type: String,
    trim: true,
    maxlength: [3000, 'Bio cannot exceed 3000 characters']
  },
  background: {
    education: [{
      degree: { type: String, trim: true },
      institution: { type: String, trim: true },
      year: { type: Number }
    }],
    experience: [{
      role: { type: String, trim: true },
      company: { type: String, trim: true },
      duration: { type: String, trim: true },
      description: { type: String, trim: true }
    }]
  },
  professionalLinks: {
    linkedin: { type: String, trim: true, match: [/^https?:\/\/.+/, 'Please provide a valid URL'] },
    twitter: { type: String, trim: true, match: [/^https?:\/\/.+/, 'Please provide a valid URL'] },
    github: { type: String, trim: true, match: [/^https?:\/\/.+/, 'Please provide a valid URL'] },
    personalWebsite: { type: String, trim: true, match: [/^https?:\/\/.+/, 'Please provide a valid URL'] }
  },
  contactEmail: {
    type: String,
    trim: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email']
  },
  emailType: {
    type: String,
    enum: ['pattern_inferred', 'publicly_listed', 'verified', 'unknown'],
    default: 'unknown'
  },
  emailSource: {
    type: String,
    enum: ['company_website', 'linkedin', 'twitter', 'github', 'personal_website', 'press_release', 'directory', 'other', 'unknown'],
    default: 'unknown'
  },
  emailDiscoveryStatus: {
    type: String,
    enum: ['not_attempted', 'publicly_listed', 'discovered', 'syntax_checked', 'mx_verified', 'deliverability_checked', 'unknown'],
    default: 'not_attempted'
  },
  emailVerificationStatus: {
    type: String,
    enum: ['unverified', 'syntax_valid', 'mx_valid', 'deliverable', 'bounced', 'unknown'],
    default: 'unverified'
  },
  sourceUrls: [sourceUrlSchema],
  dataQualityScore: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  }
}, {
  timestamps: true
});

founderSchema.index({ name: 'text', role: 'text', bio: 'text' });
founderSchema.index({ startup: 1 });

const Founder = mongoose.model('Founder', founderSchema);
export default Founder;