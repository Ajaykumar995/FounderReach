import mongoose from 'mongoose';

const roleRequirementSchema = new mongoose.Schema({
  roleTitle: { type: String, trim: true },
  education: { type: String, trim: true },
  minimumExperience: { type: String, trim: true },
  requiredSkills: [{ type: String, trim: true }],
  preferredSkills: [{ type: String, trim: true }],
  responsibilities: [{ type: String, trim: true }]
}, { _id: false });

const openRoleSchema = new mongoose.Schema({
  title: { type: String, trim: true },
  type: { type: String, trim: true, enum: ['Internship', 'Full-time', 'Contract'], default: 'Internship' },
  location: { type: String, trim: true },
  workMode: { type: String, trim: true, enum: ['On-site', 'Hybrid', 'Remote'], default: 'On-site' },
  experience: { type: String, trim: true },
  requiredSkills: [{ type: String, trim: true }],
  preferredSkills: [{ type: String, trim: true }],
  description: { type: String, trim: true },
  status: { type: String, trim: true, enum: ['sample', 'active', 'closed'], default: 'sample' }
}, { _id: false });

const sourceUrlSchema = new mongoose.Schema({
  field: { type: String, required: true },
  url: { type: String, required: true },
  accessedAt: { type: Date, default: Date.now }
}, { _id: false });

const startupSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  website: {
    type: String,
    trim: true,
    match: [/^https?:\/\/.+/, 'Please provide a valid URL']
  },
  industry: {
    type: String,
    trim: true
  },
  description: {
    type: String,
    trim: true,
    maxlength: [5000, 'Description cannot exceed 5000 characters']
  },
  location: {
    type: String,
    trim: true
  },
  products: [{
    type: String,
    trim: true
  }],
  careersPage: {
    type: String,
    trim: true,
    match: [/^https?:\/\/.+/, 'Please provide a valid URL']
  },
  foundedYear: {
    type: Number,
    min: 1990,
    max: 2030
  },
  teamSize: {
    type: String,
    trim: true
  },
  fundingStage: {
    type: String,
    trim: true,
    enum: ['Pre-seed', 'Seed', 'Series A', 'Series B', 'Series C', 'Growth', 'Unknown']
  },
  tags: [{
    type: String,
    trim: true
  }],
  companyTechnologies: [{
    type: String,
    trim: true
  }],
  companyProblems: [{
    type: String,
    trim: true
  }],
  companyInterests: [{
    type: String,
    trim: true
  }],
  targetProfiles: [{
    type: String,
    trim: true
  }],
  openRoles: [openRoleSchema],
  roleRequirements: [roleRequirementSchema],
  sourceUrls: [sourceUrlSchema],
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
  dataQualityScore: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  }
}, {
  timestamps: true
});

startupSchema.index({ name: 'text', description: 'text', industry: 'text', tags: 'text' });
startupSchema.index({ industry: 1 });
startupSchema.index({ location: 1 });
startupSchema.index({ 'openRoles.title': 1 });

const Startup = mongoose.model('Startup', startupSchema);
export default Startup;