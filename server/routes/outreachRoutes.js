import express from 'express';
import { getOutreach, createOutreach, updateOutreach, deleteOutreach, getOutreachStats } from '../controllers/outreachController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/', getOutreach);
router.get('/stats', getOutreachStats);
router.post('/', createOutreach);
router.put('/:id', updateOutreach);
router.delete('/:id', deleteOutreach);

export default router;