import { Router } from 'express';
import {
  getStudyMaterials,
  createStudyMaterial,
  updateStudyMaterial,
  deleteStudyMaterial,
  createFlashcards,
  createQuiz,
  createStudyGuide,
  submitQuizResponse,
  generateStudyGuide,
} from '../controllers/study.controller';

const router = Router();

router.get('/materials', getStudyMaterials);
router.post('/materials', createStudyMaterial);
router.patch('/materials/:id', updateStudyMaterial);
router.delete('/materials/:id', deleteStudyMaterial);

router.post('/flashcards', createFlashcards);
router.post('/quiz', createQuiz);
router.post('/quiz/:id/submit', submitQuizResponse);

router.post('/guides', createStudyGuide);
router.post('/guides/generate', generateStudyGuide);

export default router;
