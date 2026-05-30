import { Router } from 'express';
import {
  getSchedule,
  createSchedule,
  updateSchedule,
  deleteSchedule,
  smartSchedule,
  getCalendarData,
  suggestSchedule,
} from '../controllers/schedule.controller';

const router = Router();

router.get('/', getSchedule);
router.post('/', createSchedule);
router.post('/smart', smartSchedule);
router.get('/calendar', getCalendarData);
router.get('/suggestions', suggestSchedule);
router.patch('/:id', updateSchedule);
router.delete('/:id', deleteSchedule);

export default router;
