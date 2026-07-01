import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { messageRateLimiter } from '../middleware/auth';
import {
  createDirectChat,
  listChatsHandler,
  getChatHandler,
  getMessagesHandler,
  sendMessageHandler,
  editMessageHandler,
  deleteMessageHandler,
  forwardMessageHandler,
  markReadHandler,
  archiveChatHandler,
  unarchiveChatHandler,
  searchMessagesHandler,
  signUploadHandler,
} from '../controllers/chat.controller';

const router = Router();

router.use(authenticate);

router.get('/', listChatsHandler);
router.post('/direct', createDirectChat);
router.post('/upload/sign', signUploadHandler);
router.get('/:chatId', getChatHandler);
router.get('/:chatId/messages', getMessagesHandler);
router.get('/:chatId/search', searchMessagesHandler);
router.post('/:chatId/messages', messageRateLimiter, sendMessageHandler);
router.post('/:chatId/read', markReadHandler);
router.post('/:chatId/archive', archiveChatHandler);
router.delete('/:chatId/archive', unarchiveChatHandler);

router.patch('/messages/:messageId', editMessageHandler);
router.delete('/messages/:messageId', deleteMessageHandler);
router.post('/messages/:messageId/forward', forwardMessageHandler);

export default router;
