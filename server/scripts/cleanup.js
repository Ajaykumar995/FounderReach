import mongoose from 'mongoose';
import { setServers } from 'dns';
import { config } from '../config/env.js';
import Startup from '../models/Startup.js';
import Founder from '../models/Founder.js';

setServers(['8.8.8.8', '8.8.4.4']);

const runCleanup = async () => {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(config.mongoUri);
    console.log('Connected successfully.');

    // Count documents
    const startupCount = await Startup.countDocuments();
    const founderCount = await Founder.countDocuments();

    console.log('\n--- Database Collection Status ---');
    console.log(`Collection: startups (Model: Startup) | Document Count: ${startupCount}`);
    console.log(`Collection: founders (Model: Founder) | Document Count: ${founderCount}`);
    console.log('----------------------------------\n');

    const executeDeletion = process.argv.includes('--execute');

    if (!executeDeletion) {
      console.log('Dry run complete. To proceed with deletion of ONLY these two collections, run with --execute');
      await mongoose.disconnect();
      process.exit(0);
    }

    console.log('Executing deletion for startups and founders collections...');

    const startupDeleteResult = await Startup.deleteMany({});
    const founderDeleteResult = await Founder.deleteMany({});

    console.log(`\nDeleted ${startupDeleteResult.deletedCount} documents from 'startups'.`);
    console.log(`Deleted ${founderDeleteResult.deletedCount} documents from 'founders'.`);

    // Verify
    const remainingStartups = await Startup.countDocuments();
    const remainingFounders = await Founder.countDocuments();

    console.log('\n--- Verification ---');
    console.log(`startups collection remaining count: ${remainingStartups}`);
    console.log(`founders collection remaining count: ${remainingFounders}`);
    console.log('--------------------\n');

    await mongoose.disconnect();
    console.log('Disconnected from MongoDB.');
  } catch (error) {
    console.error('Error during cleanup:', error);
    process.exit(1);
  }
};

runCleanup();
