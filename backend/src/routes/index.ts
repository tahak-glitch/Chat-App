import { Router } from 'express';
import healthRoutes from './health.routes';
import authRoutes from './auth.routes';
import societyRoutes from './society.routes';
import chatRoutes from './chat.routes';
import userRoutes from './user.routes';
import groupRoutes from './group.routes';
import listingRoutes from './listing.routes';
import notificationRoutes from './notification.routes';
import adminRoutes from './admin.routes';

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/societies', societyRoutes);
router.use('/chats', chatRoutes);
router.use('/users', userRoutes);
router.use('/groups', groupRoutes);
router.use('/listings', listingRoutes);
router.use('/notifications', notificationRoutes);
router.use('/admin', adminRoutes);

export default router;
