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
    return jwt.sign({ id: this._id }, 'test-secret', { expiresIn: '30d' });
  };

  User = mongoose.model('User', userSchema);

  app = express();
  app.use(express.json());
  app.use(cookieParser());

  app.post('/api/auth/register', async (req, res) => {
    try {
      const { name, email, password } = req.body;
      const existing = await User.findOne({ email });
      if (existing) return res.status(400).json({ success: false, error: 'Email already registered' });
      const user = await User.create({ name, email, password });
      const token = user.getSignedJwtToken();
      res.cookie('token', token, { httpOnly: true, maxAge: 30 * 24 * 60 * 60 * 1000 });
      res.status(201).json({ success: true, token, user: { id: user._id, name: user.name, email: user.email } });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    try {
      const { email, password } = req.body;
      const user = await User.findOne({ email }).select('+password');
      if (!user) return res.status(401).json({ success: false, error: 'Invalid credentials' });
      const match = await user.matchPassword(password);
      if (!match) return res.status(401).json({ success: false, error: 'Invalid credentials' });
      const token = user.getSignedJwtToken();
      res.cookie('token', token, { httpOnly: true, maxAge: 30 * 24 * 60 * 60 * 1000 });
      res.json({ success: true, token, user: { id: user._id, name: user.name, email: user.email } });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.get('/api/auth/me', async (req, res) => {
    try {
      let token = req.cookies?.token || req.headers.authorization?.split(' ')[1];
      if (!token) return res.status(401).json({ success: false, error: 'Not authorized' });
      const decoded = jwt.verify(token, 'test-secret');
      const user = await User.findById(decoded.id).select('-password');
      if (!user) return res.status(401).json({ success: false, error: 'User not found' });
      res.json({ success: true, user: { id: user._id, name: user.name, email: user.email } });
    } catch (err) {
      res.status(401).json({ success: false, error: 'Not authorized' });
    }
  });
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

beforeEach(async () => {
  await User.deleteMany({});
});

describe('Authentication API', () => {
  test('register creates new user', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test User', email: 'test@example.com', password: 'password123' });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.user).toHaveProperty('id');
    expect(res.body.user.email).toBe('test@example.com');
  });

  test('register fails with duplicate email', async () => {
    await User.create({ name: 'Existing', email: 'dup@example.com', password: 'password123' });

    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test', email: 'dup@example.com', password: 'password123' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test('login succeeds with correct credentials', async () => {
    await User.create({ name: 'Test User', email: 'login@test.com', password: 'password123' });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'login@test.com', password: 'password123' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.token).toBeDefined();
  });

  test('login fails with wrong password', async () => {
    await User.create({ name: 'Test User', email: 'wrong@test.com', password: 'password123' });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'wrong@test.com', password: 'wrongpassword' });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  test('login fails for non-existent user', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nonexistent@test.com', password: 'password123' });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  test('getMe returns user with valid token', async () => {
    const user = await User.create({ name: 'Me User', email: 'me@test.com', password: 'password123' });
    const token = user.getSignedJwtToken();

    const res = await request(app)
      .get('/api/auth/me')
      .set('Cookie', [`token=${token}`]);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.user.email).toBe('me@test.com');
  });

  test('getMe fails without token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });
});