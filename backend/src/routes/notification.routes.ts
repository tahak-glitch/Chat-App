import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import {
  listNotificationsHandler,
  unreadCountHandler,
  markAsReadHandler,
  markAllAsReadHandler,
  deleteNotificationHandler,
  getSettingsHandler,
  updateSettingsHandler,
  registerFcmTokenHandler,
} from '../controllers/notification.controller';

const router = Router();

router.use(authenticate);

router.get('/', listNotificationsHandler);
router.get('/unread-count', unreadCountHandler);
router.post('/read-all', markAllAsReadHandler);
router.post('/register-token', registerFcmTokenHandler);
router.get('/settings', getSettingsHandler);
router.patch('/settings', updateSettingsHandler);
router.patch('/:notificationId/read', markAsReadHandler);
router.delete('/:notificationId', deleteNotificationHandler);

export default router;
