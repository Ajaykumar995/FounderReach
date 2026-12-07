import express from 'express';
import { searchStartups, getStartupById, getFounderById, getRecommendations } from '../controllers/startupController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/', searchStartups);
router.get('/recommendations', protect, getRecommendations);
router.get('/:id', getStartupById);
router.get('/founder/:id', getFounderById);

export default router;