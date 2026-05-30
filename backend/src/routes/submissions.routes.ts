import { Router } from 'express';
import {
  getSubmissions,
  getSubmission,
  createSubmission,
  updateSubmission,
  submitToTarget,
  deleteSubmission,
  getSubmissionStatus,
  updateSubmissionVersion,
} from '../controllers/submissions.controller';

const router = Router();

router.get('/', getSubmissions);
router.post('/', createSubmission);
router.get('/:id', getSubmission);
router.get('/:id/status', getSubmissionStatus);
router.patch('/:id', updateSubmission);
router.post('/:id/submit', submitToTarget);
router.post('/:id/version', updateSubmissionVersion);
router.delete('/:id', deleteSubmission);

export default router;
