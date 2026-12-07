import express from 'express';
import mongoose from 'mongoose';
import EmailDraft from './models/EmailDraft.js';
import Outreach from './models/Outreach.js';

const app = express();

// Connect to MongoDB first
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(e => console.error('MongoDB connection error:', e));

app.get('/api/admin/migrate-outreach', async (req, res) => {
  try {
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
    console.error(e);
    res.status(500).json({ success: false, error: e.message });
  }
});

const PORT = 5002;
app.listen(PORT, () => console.log(`Migration server on port ${PORT}`));
