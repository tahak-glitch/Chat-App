import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import {
  searchUsersHandler,
  blockUserHandler,
  unblockUserHandler,
  listBlockedHandler,
  reportHandler,
} from '../controllers/user.controller';

const router = Router();

router.use(authenticate);

router.get('/search', searchUsersHandler);
router.get('/blocked', listBlockedHandler);
router.post('/:userId/block', blockUserHandler);
router.delete('/:userId/block', unblockUserHandler);
router.post('/report', reportHandler);

export default router;
