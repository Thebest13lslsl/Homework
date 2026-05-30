import { Router } from 'express';
import {
  triggerSync,
  getSyncStatus,
  getSyncHistory,
  getLastSyncTime,
  getSyncSummary,
  updateSyncSettings,
  verifySyncStatus,
} from '../controllers/sync.controller';

const router = Router();

router.post('/trigger', triggerSync);
router.get('/job/:jobId', getSyncStatus);
router.get('/history', getSyncHistory);
router.get('/last-sync', getLastSyncTime);
router.get('/summary', getSyncSummary);
router.get('/status', verifySyncStatus);
router.patch('/settings', updateSyncSettings);

export default router;
