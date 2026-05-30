import { Router } from 'express';
import {
  getGradeTrends,
  getPredictions,
  getWeaknesses,
  getPerformanceSummary,
  getAssignmentAnalytics,
  getUpcomingDeadlines,
} from '../controllers/analytics.controller';

const router = Router();

router.get('/trends', getGradeTrends);
router.get('/predictions', getPredictions);
router.get('/weaknesses', getWeaknesses);
router.get('/summary', getPerformanceSummary);
router.get('/assignments', getAssignmentAnalytics);
router.get('/deadlines', getUpcomingDeadlines);

export default router;
