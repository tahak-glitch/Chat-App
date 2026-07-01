import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { authenticate } from '../middleware/authenticate';
import {
  syncUserHandler,
  getMeHandler,
  updateProfileHandler,
  deleteAccountHandler,
  updateStatusHandler,
} from '../controllers/auth.controller';
import { devLoginHandler } from '../controllers/dev-auth.controller';

const router = Router();

const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: {
    success: false,
    error: { code: 'AUTH_RATE_LIMIT', message: 'Too many auth attempts' },
  },
});

router.post('/dev-login', authRateLimiter, devLoginHandler);
router.post('/sync', authRateLimiter, syncUserHandler);
router.get('/me', authenticate, getMeHandler);
router.patch('/profile', authenticate, updateProfileHandler);
router.patch('/status', authenticate, updateStatusHandler);
router.delete('/account', authenticate, deleteAccountHandler);

export default router;
