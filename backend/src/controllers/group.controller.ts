import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';
import { sendSuccess, sendCreated, sendNoContent } from '../utils/response';
import { param } from '../utils/params';
import {
  listUserGroups,
  getGroup,
  joinByInviteCode,
  joinGroup,
  leaveGroup,
  removeMember,
  updateMemberRole,
  muteGroup,
  unmuteGroup,
  getGroupMembers,
  getInviteInfo,
  listAnnouncements,
  createAnnouncement,
  listPolls,
  createPoll,
  votePoll,
  listEvents,
  createEvent,
  rsvpEvent,
  pinMessage,
  unpinMessage,
  getPinnedMessages,
  createCustomGroup,
} from '../services/group.service';
import {
  joinByInviteSchema,
  updateMemberRoleSchema,
  muteGroupSchema,
  createAnnouncementSchema,
  createPollSchema,
  votePollSchema,
  createEventSchema,
  rsvpEventSchema,
  pinMessageSchema,
  createGroupSchema,
} from '../validators/group.validator';

export const listGroupsHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const groups = await listUserGroups(req.user!.id);
  sendSuccess(res, groups);
});

export const createGroupHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const input = createGroupSchema.parse(req.body);
  const group = await createCustomGroup(req.user!.id, input);
  sendCreated(res, group);
});

export const getGroupHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const group = await getGroup(param(req.params.groupId), req.user!.id);
  sendSuccess(res, group);
});

export const joinByInviteHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { inviteCode } = joinByInviteSchema.parse(req.body);
  const group = await joinByInviteCode(req.user!.id, inviteCode);
  sendCreated(res, group);
});

export const joinGroupHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const group = await joinGroup(param(req.params.groupId), req.user!.id);
  sendSuccess(res, group);
});

export const leaveGroupHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  await leaveGroup(param(req.params.groupId), req.user!.id);
  sendNoContent(res);
});

export const removeMemberHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  await removeMember(
    param(req.params.groupId),
    req.user!.id,
    param(req.params.userId),
  );
  sendNoContent(res);
});

export const updateRoleHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { role } = updateMemberRoleSchema.parse(req.body);
  await updateMemberRole(
    param(req.params.groupId),
    req.user!.id,
    param(req.params.userId),
    role,
  );
  sendNoContent(res);
});

export const muteGroupHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { hours } = muteGroupSchema.parse(req.body);
  await muteGroup(param(req.params.groupId), req.user!.id, hours);
  sendNoContent(res);
});

export const unmuteGroupHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  await unmuteGroup(param(req.params.groupId), req.user!.id);
  sendNoContent(res);
});

export const getMembersHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const members = await getGroupMembers(param(req.params.groupId), req.user!.id);
  sendSuccess(res, members);
});

export const getInviteHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const info = await getInviteInfo(param(req.params.groupId), req.user!.id);
  sendSuccess(res, info);
});

export const listAnnouncementsHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const items = await listAnnouncements(param(req.params.groupId), req.user!.id);
  sendSuccess(res, items);
});

export const createAnnouncementHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const input = createAnnouncementSchema.parse(req.body);
  const item = await createAnnouncement(param(req.params.groupId), req.user!.id, input);
  sendCreated(res, item);
});

export const listPollsHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const polls = await listPolls(param(req.params.groupId), req.user!.id);
  sendSuccess(res, polls);
});

export const createPollHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const input = createPollSchema.parse(req.body);
  const poll = await createPoll(param(req.params.groupId), req.user!.id, input);
  sendCreated(res, poll);
});

export const votePollHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { optionIds } = votePollSchema.parse(req.body);
  const polls = await votePoll(param(req.params.pollId), req.user!.id, optionIds);
  sendSuccess(res, polls);
});

export const listEventsHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const events = await listEvents(param(req.params.groupId), req.user!.id);
  sendSuccess(res, events);
});

export const createEventHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const input = createEventSchema.parse(req.body);
  const event = await createEvent(param(req.params.groupId), req.user!.id, input);
  sendCreated(res, event);
});

export const rsvpEventHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { status } = rsvpEventSchema.parse(req.body);
  await rsvpEvent(param(req.params.eventId), req.user!.id, status);
  sendNoContent(res);
});

export const pinMessageHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { messageId } = pinMessageSchema.parse(req.body);
  await pinMessage(param(req.params.groupId), req.user!.id, messageId);
  sendNoContent(res);
});

export const unpinMessageHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  await unpinMessage(param(req.params.groupId), req.user!.id, param(req.params.messageId));
  sendNoContent(res);
});

export const getPinnedHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const pinned = await getPinnedMessages(param(req.params.groupId), req.user!.id);
  sendSuccess(res, pinned);
});
