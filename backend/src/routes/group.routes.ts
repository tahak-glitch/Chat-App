import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import {
  listGroupsHandler,
  createGroupHandler,
  getGroupHandler,
  joinByInviteHandler,
  joinGroupHandler,
  leaveGroupHandler,
  removeMemberHandler,
  updateRoleHandler,
  muteGroupHandler,
  unmuteGroupHandler,
  getMembersHandler,
  getInviteHandler,
  listAnnouncementsHandler,
  createAnnouncementHandler,
  listPollsHandler,
  createPollHandler,
  votePollHandler,
  listEventsHandler,
  createEventHandler,
  rsvpEventHandler,
  pinMessageHandler,
  unpinMessageHandler,
  getPinnedHandler,
} from '../controllers/group.controller';

const router = Router();

router.use(authenticate);

router.get('/', listGroupsHandler);
router.post('/', createGroupHandler);
router.post('/join', joinByInviteHandler);

router.get('/:groupId', getGroupHandler);
router.post('/:groupId/join', joinGroupHandler);
router.post('/:groupId/leave', leaveGroupHandler);
router.post('/:groupId/mute', muteGroupHandler);
router.delete('/:groupId/mute', unmuteGroupHandler);
router.get('/:groupId/members', getMembersHandler);
router.get('/:groupId/invite', getInviteHandler);

router.get('/:groupId/announcements', listAnnouncementsHandler);
router.post('/:groupId/announcements', createAnnouncementHandler);

router.get('/:groupId/polls', listPollsHandler);
router.post('/:groupId/polls', createPollHandler);
router.post('/polls/:pollId/vote', votePollHandler);

router.get('/:groupId/events', listEventsHandler);
router.post('/:groupId/events', createEventHandler);
router.post('/events/:eventId/rsvp', rsvpEventHandler);

router.get('/:groupId/pinned', getPinnedHandler);
router.post('/:groupId/pin', pinMessageHandler);
router.delete('/:groupId/pin/:messageId', unpinMessageHandler);

router.patch('/:groupId/members/:userId/role', updateRoleHandler);
router.delete('/:groupId/members/:userId', removeMemberHandler);

export default router;
