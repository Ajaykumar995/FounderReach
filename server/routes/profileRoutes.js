import express from 'express';
import { uploadResume, getProfile, createOrUpdateProfile, deleteProfile } from '../controllers/profileController.js';
import { protect } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.use(protect);

router.post('/resume/upload', upload.single('resume'), uploadResume);

router.get('/', getProfile);

router.put('/', createOrUpdateProfile);

router.delete('/', deleteProfile);

export default router;