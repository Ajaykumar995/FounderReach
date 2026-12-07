import request from 'supertest';
import express from 'express';
import cookieParser from 'cookie-parser';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongoServer;
let app;
let User;
let Startup;
let Founder;
let EmailDraft;
let Outreach;

const TEST_JWT_SECRET = 'test-secret';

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

  userSchema.methods.getSignedJwtToken = function() {
    return jwt.sign({ id: this._id }, TEST_JWT_SECRET, { expiresIn: '30d' });
  };

  User = mongoose.model('User', userSchema);

  const startupSchema = new mongoose.Schema({
    name: String,
    website: String,
    industry: String,
    location: String
  });
  Startup = mongoose.model('Startup', startupSchema);

  const founderSchema = new mongoose.Schema({
    startup: { type: mongoose.Schema.Types.ObjectId, ref: 'Startup' },
    name: String,
    role: String
  });
  Founder = mongoose.model('Founder', founderSchema);

  const emailDraftSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    subject: String,
    body: String
  });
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

  app.get('/api/outreach', protect, async (req, res) => {
    const items = await Outreach.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, count: items.length, data: items });
  });

  app.post('/api/outreach', protect, async (req, res) => {
    const { startupId, founderId, emailDraftId, status, notes, followUpDate } = req.body;
    let startupName = '', founderName = '', subject = '', body = '';

    if (startupId) {
      const s = await Startup.findById(startupId);
      if (s) startupName = s.name;
    }
    if (founderId) {
      const f = await Founder.findById(founderId);
      if (f) founderName = f.name;
    }
    if (emailDraftId) {
      const d = await EmailDraft.findById(emailDraftId);
      if (d) { subject = d.subject; body = d.body; }
    }

    const outreach = await Outreach.create({
      user: req.user._id,
      startup: startupId,
      founder: founderId,
      emailDraft: emailDraftId,
      startupName, founderName, subject, body,
      status: status || 'draft',
      notes, followUpDate
    });
    res.status(201).json({ success: true, data: outreach });
  });

  app.put('/api/outreach/:id', protect, async (req, res) => {
    let outreach = await Outreach.findOne({ _id: req.params.id, user: req.user._id });
    if (!outreach) return res.status(404).json({ success: false, error: 'Outreach log not found' });
    outreach = await Outreach.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, data: outreach });
  });

  app.delete('/api/outreach/:id', protect, async (req, res) => {
    const outreach = await Outreach.findOne({ _id: req.params.id, user: req.user._id });
    if (!outreach) return res.status(404).json({ success: false, error: 'Outreach log not found' });
    await Outreach.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Outreach record deleted' });
  });
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

beforeEach(async () => {
  await User.deleteMany({});
  await Startup.deleteMany({});
  await Founder.deleteMany({});
  await EmailDraft.deleteMany({});
  await Outreach.deleteMany({});
});

describe('Outreach API', () => {
  let user, token, startup, founder, draft;

  beforeEach(async () => {
    user = await User.create({ name: 'Outreach User', email: 'outreach@example.com', password: 'password123' });
    token = user.getSignedJwtToken();
    startup = await Startup.create({ name: 'Razorpay', industry: 'FinTech' });
    founder = await Founder.create({ startup: startup._id, name: 'Harshil Mathur' });
    draft = await EmailDraft.create({ user: user._id, subject: 'Cold Outreach', body: 'Hello Harshil' });
  });

  test('POST /api/outreach creates an outreach tracking record', async () => {
    const res = await request(app)
      .post('/api/outreach')
      .set('Authorization', `Bearer ${token}`)
      .send({
        startupId: startup._id.toString(),
        founderId: founder._id.toString(),
        emailDraftId: draft._id.toString(),
        status: 'testSent',
        notes: 'Sent test email via platform'
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.startupName).toBe('Razorpay');
    expect(res.body.data.founderName).toBe('Harshil Mathur');
    expect(res.body.data.status).toBe('testSent');
  });

  test('GET /api/outreach returns user outreach records', async () => {
    await Outreach.create({
      user: user._id,
      startupName: 'Razorpay',
      founderName: 'Harshil Mathur',
      status: 'testSent'
    });

    const res = await request(app)
      .get('/api/outreach')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.count).toBe(1);
    expect(res.body.data[0].startupName).toBe('Razorpay');
  });

  test('PUT /api/outreach/:id updates status and notes', async () => {
    const record = await Outreach.create({
      user: user._id,
      startupName: 'Razorpay',
      founderName: 'Harshil Mathur',
      status: 'draft'
    });

    const res = await request(app)
      .put(`/api/outreach/${record._id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'replied', notes: 'Founder replied on LinkedIn!' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('replied');
    expect(res.body.data.notes).toBe('Founder replied on LinkedIn!');
  });

  test('DELETE /api/outreach/:id deletes record', async () => {
    const record = await Outreach.create({
      user: user._id,
      startupName: 'Razorpay',
      founderName: 'Harshil Mathur',
      status: 'draft'
    });

    const res = await request(app)
      .delete(`/api/outreach/${record._id}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);

    const check = await Outreach.findById(record._id);
    expect(check).toBeNull();
  });
});
