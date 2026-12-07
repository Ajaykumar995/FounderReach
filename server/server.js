import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { config } from './config/env.js';
import { connectDB } from './config/db.js';
import { errorHandler } from './middleware/errorHandler.js';
import authRoutes from './routes/authRoutes.js';
import profileRoutes from './routes/profileRoutes.js';
import startupRoutes from './routes/startupRoutes.js';
import emailRoutes from './routes/emailRoutes.js';
import outreachRoutes from './routes/outreachRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import { setServers } from 'dns';

setServers(['8.8.8.8', '8.8.4.4']);

const app = express();

const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:5176',
  'https://founderreachh.netlify.app',
  'https://founderreach-61l9.onrender.com',
  ...(config.frontendOrigins || [])
].map(o => o.trim()).filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps, curl, Postman)
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) !== -1 || process.env.NODE_ENV === 'development') {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Cookie', 'X-Requested-With', 'Accept'],
  exposedHeaders: ['Set-Cookie']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'FounderReach API is running', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/startups', startupRoutes);
app.use('/api/emails', emailRoutes);
app.use('/api/outreach', outreachRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Migration endpoint for outreach records
app.get('/api/admin/migrate-outreach', async (req, res) => {
  try {
    const EmailDraft = (await import('./models/EmailDraft.js')).default;
    const Outreach = (await import('./models/Outreach.js')).default;

    const drafts = await EmailDraft.find({}).lean().maxTimeMS(30000);
    console.log('Total drafts found:', drafts.length);

    let created = 0;
    for (const draft of drafts) {
      const exists = await Outreach.findOne({ emailDraftId: draft._id });
      if (!exists) {
        await Outreach.create({
          user: draft.user,
          startupId: draft.startupId,
          founderId: draft.founderId,
          emailDraftId: draft._id,
          subject: draft.subject,
          body: draft.body,
          startupName: draft.startupName,
          founderName: draft.founderName,
          status: draft.status || 'draft',
          testSentAt: draft.testSentAt
        });
        console.log('Created outreach record for draft:', draft._id);
        created++;
      }
    }
    res.json({ success: true, message: `Migration completed! Created ${created} new outreach records` });
  } catch (e) {
    console.error('Migration error:', e);
    res.status(500).json({ success: false, error: e.message });
  }
});

app.use(errorHandler);

const PORT = config.port;

const startServer = async () => {
  try {
    await connectDB();
  } catch (error) {
    console.warn('MongoDB connection failed, continuing without database:', error.message);
  }
  app.listen(PORT, () => {
    console.log(`Server running in ${config.nodeEnv} mode on port ${PORT}`);
  });
};

startServer();