import { Router } from 'express';
import {
  getStudyGroups,
  createStudyGroup,
  getStudyGroup,
  updateStudyGroup,
  deleteStudyGroup,
  addMember,
  removeMember,
  shareAssignment,
  shareMaterial,
  getGroupMaterials,
} from '../controllers/collaboration.controller';

const router = Router();

router.get('/groups', getStudyGroups);
router.post('/groups', createStudyGroup);
router.get('/groups/:id', getStudyGroup);
router.patch('/groups/:id', updateStudyGroup);
router.delete('/groups/:id', deleteStudyGroup);

router.post('/groups/:id/members', addMember);
router.delete('/groups/:id/members/:memberId', removeMember);

router.post('/share/assignment', shareAssignment);
router.post('/share/material', shareMaterial);
router.get('/groups/:id/materials', getGroupMaterials);

export default router;
