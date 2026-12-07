import express from 'express';
import { generateEmail, saveDraft, getDrafts, getDraft, updateDraft, deleteDraft, sendTestEmail, getOllamaStatus } from '../controllers/emailController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/ollama/status', getOllamaStatus);
router.post('/generate', generateEmail);
router.post('/drafts', saveDraft);
router.get('/drafts', getDrafts);
router.get('/drafts/:id', getDraft);
router.put('/drafts/:id', updateDraft);
router.delete('/drafts/:id', deleteDraft);
router.post('/drafts/:id/send-test', sendTestEmail);

export default router;