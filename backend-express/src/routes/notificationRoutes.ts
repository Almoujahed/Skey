import { Router } from 'express';
import {
  getNotifications, getUnreadCount, markAsRead, markAllAsRead
} from '../controllers/notificationController';
import { authenticate, optionalAuth } from '../middleware/auth';

const router = Router();

router.get('/', authenticate as any, getNotifications as any);
router.get('/unread-count', optionalAuth as any, getUnreadCount as any);
router.patch('/read-all', authenticate as any, markAllAsRead as any);
router.patch('/:id/read', authenticate as any, markAsRead as any);

export default router;
