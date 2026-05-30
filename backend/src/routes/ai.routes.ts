import { Router } from 'express';
import {
  generateContent,
  getVersions,
  scoreQuality,
  regenerateContent,
  getFeedback,
} from '../controllers/ai.controller';

const router = Router();

router.post('/generate', generateContent);
router.get('/:assignmentId/versions', getVersions);
router.post('/:submissionId/score', scoreQuality);
router.post('/:assignmentId/regenerate', regenerateContent);
router.get('/:submissionId/feedback', getFeedback);

export default router;
