import mongoose from 'mongoose';
import { config } from './env.js';
import { setServers } from 'dns';

setServers(['8.8.8.8', '8.8.4.4']);

export async function connectDB() {
  try {
    await mongoose.connect(config.mongoUri);
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    process.exit(1);
  }
}