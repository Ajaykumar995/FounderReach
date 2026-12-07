import mongoose from 'mongoose';

const userProfileSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  fullName: {
    type: String,
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Please add a valid email']
  },
  education: {
    degree: { type: String, trim: true },
    college: { type: String, trim: true },
    graduationYear: { type: Number, min: 1950, max: 2030 },
    fieldOfStudy: { type: String, trim: true }
  },
  skills: [{
    type: String,
    trim: true
  }],
  experience: [{
    role: { type: String, trim: true },
    company: { type: String, trim: true },
    startDate: { type: Date },
    endDate: { type: Date },
    current: { type: Boolean, default: false },
    description: { type: String, trim: true }
  }],
  projects: [{
    name: { type: String, trim: true },
    description: { type: String, trim: true },
    technologies: [{ type: String, trim: true }],
    link: { type: String, trim: true }
  }],
  interests: [{
    type: String,
    trim: true
  }],
  preferredRoles: [{
    type: String,
    trim: true
  }],
  preferredLocations: [{
    type: String,
    trim: true
  }],
  remotePreference: {
    type: String,
    enum: ['remote', 'hybrid', 'onsite', 'any'],
    default: 'any'
  },
  personalIntro: {
    type: String,
    trim: true,
    maxlength: [1000, 'Personal introduction cannot exceed 1000 characters']
  },
  resumeFileName: { type: String },
  resumeUploadedAt: { type: Date },
  isComplete: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

const UserProfile = mongoose.model('UserProfile', userProfileSchema);
export default UserProfile;