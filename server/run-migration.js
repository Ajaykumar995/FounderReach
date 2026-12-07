import mongoose from 'mongoose';
import EmailDraft from './models/EmailDraft.js';
import Outreach from './models/Outreach.js';

async function migrate() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');
    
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
    console.log('Migration completed! Created', created, 'new outreach records');
    process.exit(0);
  } catch (e) {
    console.error('Migration error:', e);
    process.exit(1);
  }
}

migrate();
