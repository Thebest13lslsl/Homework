import { Router } from 'express';
import {
  getSettings,
  updateSettings,
  updateTheme,
  updateNotifications,
  updatePrivacy,
  updateAISettings,
  resetSettings,
  getAISettings,
  getSyncSettings,
  exportSettings,
} from '../controllers/settings.controller';

const router = Router();

router.get('/', getSettings);
router.patch('/', updateSettings);
router.patch('/theme', updateTheme);
router.patch('/notifications', updateNotifications);
router.patch('/privacy', updatePrivacy);
router.patch('/ai', updateAISettings);
router.post('/reset', resetSettings);

router.get('/ai', getAISettings);
router.get('/sync', getSyncSettings);
router.get('/export', exportSettings);

export default router;
