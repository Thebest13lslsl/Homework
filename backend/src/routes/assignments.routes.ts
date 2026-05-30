import { Router } from 'express';
import {
  getAssignments,
  getAssignment,
  createAssignment,
  updateAssignment,
  deleteAssignment,
  getAssignmentStats,
  bulkUpdateAssignments,
} from '../controllers/assignments.controller';

const router = Router();

router.get('/', getAssignments);
router.get('/stats', getAssignmentStats);
router.post('/', createAssignment);
router.get('/:id', getAssignment);
router.patch('/:id', updateAssignment);
router.delete('/:id', deleteAssignment);
router.patch('/bulk/update', bulkUpdateAssignments);

export default router;
