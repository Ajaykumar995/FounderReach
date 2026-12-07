import request from 'supertest';
import express from 'express';
import cookieParser from 'cookie-parser';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { jest } from '@jest/globals';

let mongoServer;
let app;
let User;
let EmailDraft;
let Outreach;

const TEST_JWT_SECRET = 'test-secret';
const TEST_SMTP_USER = 'user@example.com';

const mockSendMail = jest.fn().mockResolvedValue({ messageId: 'test-message-id' });

jest.unstable_mockModule('nodemailer', () => ({
  createTransport: () => ({
    sendMail: mockSendMail,
    verify: jest.fn().mockResolvedValue(true)
  })
}));

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);

  const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ['user', 'admin'], default: 'user' }
  }, { timestamps: true });

  userSchema.pre('save', async function(next) {
    if (!this.isModified('password')) return next();
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  });

  userSchema.methods.matchPassword = async function(enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
  };

  userSchema.methods.getSignedJwtToken = function() {
    return jwt.sign({ id: this._id }, TEST_JWT_SECRET, { expiresIn: '30d' });
  };

  User = mongoose.model('User', userSchema);

  const emailDraftSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    founder: { type: mongoose.Schema.Types.ObjectId, ref: 'Founder' },
    startup: { type: mongoose.Schema.Types.ObjectId, ref: 'Startup' },
    subject: { type: String, required: true },
    body: { type: String, required: true },
    matchScore: Number,
    matchReasons: [String],
    status: { type: String, enum: ['draft', 'testSent', 'approved', 'sent', 'archived'], default: 'draft' },
    generatedBy: { type: String, enum: ['ai', 'template', 'manual'], default: 'manual' },
    usedFacts: { type: Map, of: String }
  }, { timestamps: true });

  EmailDraft = mongoose.model('EmailDraft', emailDraftSchema);

  const outreachSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    startup: { type: mongoose.Schema.Types.ObjectId, ref: 'Startup' },
    founder: { type: mongoose.Schema.Types.ObjectId, ref: 'Founder' },
    emailDraft: { type: mongoose.Schema.Types.ObjectId, ref: 'EmailDraft' },
    startupName: String,
    founderName: String,
    subject: String,
    body: String,
    status: { type: String, enum: ['draft', 'testSent', 'planned', 'replied', 'archived'], default: 'draft' },
    notes: String,
    followUpDate: Date
  }, { timestamps: true });

  Outreach = mongoose.model('Outreach', outreachSchema);

  app = express();
  app.use(express.json());
  app.use(cookieParser());

  const protect = (req, res, next) => {
    let token = req.cookies?.token || req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ success: false, error: 'Not authorized' });
    try {
      const decoded = jwt.verify(token, TEST_JWT_SECRET);
      req.user = { _id: decoded.id };
      next();
    } catch (err) {
      res.status(401).json({ success: false, error: 'Not authorized' });
    }
  };

  app.post('/api/emails/send-test', protect, async (req, res) => {
    try {
      const { draftId } = req.body;
      const draft = await EmailDraft.findById(draftId).populate('user');
      if (!draft) return res.status(404).json({ success: false, error: 'Draft not found' });
      if (draft.user._id.toString() !== req.user._id) {
        return res.status(403).json({ success: false, error: 'Not authorized to send this draft' });
      }

      const recipientEmail = draft.user.email;

      await mockSendMail({
        from: `FounderReach <${TEST_SMTP_USER}>`,
        to: recipientEmail,
        subject: draft.subject,
        text: draft.body,
        html: draft.body.replace(/\n/g, '<br>')
      });

      draft.status = 'testSent';
      await draft.save();

      res.json({ success: true, message: 'Test email sent to your registered email', sentTo: recipientEmail });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.get('/api/emails/status', protect, async (req, res) => {
    res.json({ success: true, data: { ollama: false, template: true, smtp: true } });
  });
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

beforeEach(async () => {
  await User.deleteMany({});
  await EmailDraft.deleteMany({});
  await Outreach.deleteMany({});
  mockSendMail.mockClear();
});

describe('Email Service - Recipient Restriction Enforcement', () => {
  let user1, user2, token1, token2, draft1, draft2;

  beforeEach(async () => {
    user1 = await User.create({ name: 'User One', email: 'user1@example.com', password: 'password123' });
    user2 = await User.create({ name: 'User Two', email: 'user2@example.com', password: 'password123' });

    token1 = user1.getSignedJwtToken();
    token2 = user2.getSignedJwtToken();

    draft1 = await EmailDraft.create({
      user: user1._id,
      subject: 'Test Subject 1',
      body: 'Test body for user 1',
      matchScore: 85,
      matchReasons: ['Good match'],
      status: 'draft',
      generatedBy: 'template'
    });

    draft2 = await EmailDraft.create({
      user: user2._id,
      subject: 'Test Subject 2',
      body: 'Test body for user 2',
      matchScore: 75,
      matchReasons: ['Decent match'],
      status: 'draft',
      generatedBy: 'template'
    });
  });

  test('send-test sends email ONLY to authenticated user email', async () => {
    const res = await request(app)
      .post('/api/emails/send-test')
      .set('Cookie', [`token=${token1}`])
      .send({ draftId: draft1._id.toString() });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.sentTo).toBe('user1@example.com');

    expect(mockSendMail).toHaveBeenCalledTimes(1);
    const callArgs = mockSendMail.mock.calls[0][0];
    expect(callArgs.to).toBe('user1@example.com');
    expect(callArgs.to).not.toBe('user2@example.com');
  });

  test('send-test rejects sending to different user draft', async () => {
    const res = await request(app)
      .post('/api/emails/send-test')
      .set('Cookie', [`token=${token1}`])
      .send({ draftId: draft2._id.toString() });

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toBe('Not authorized to send this draft');

    expect(mockSendMail).not.toHaveBeenCalled();
  });

  test('send-test rejects unauthenticated requests', async () => {
    const res = await request(app)
      .post('/api/emails/send-test')
      .send({ draftId: draft1._id.toString() });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(mockSendMail).not.toHaveBeenCalled();
  });

  test('send-test with invalid token fails', async () => {
    const res = await request(app)
      .post('/api/emails/send-test')
      .set('Cookie', ['token=invalid-token'])
      .send({ draftId: draft1._id.toString() });

    expect(res.status).toBe(401);
    expect(mockSendMail).not.toHaveBeenCalled();
  });

  test('send-test updates draft status to testSent', async () => {
    await request(app)
      .post('/api/emails/send-test')
      .set('Cookie', [`token=${token1}`])
      .send({ draftId: draft1._id.toString() });

    const updatedDraft = await EmailDraft.findById(draft1._id);
    expect(updatedDraft.status).toBe('testSent');
  });

  test('send-test fails for non-existent draft', async () => {
    const fakeId = new mongoose.Types.ObjectId();
    const res = await request(app)
      .post('/api/emails/send-test')
      .set('Cookie', [`token=${token1}`])
      .send({ draftId: fakeId.toString() });

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(mockSendMail).not.toHaveBeenCalled();
  });

  test('email status endpoint returns service availability', async () => {
    const res = await request(app)
      .get('/api/emails/status')
      .set('Cookie', [`token=${token1}`]);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('smtp', true);
  });
});