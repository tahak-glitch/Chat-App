import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { requireAdmin, requireSuperAdmin } from '../middleware/requireAdmin';
import {
  dashboardHandler,
  listReportsHandler,
  getReportHandler,
  reviewReportHandler,
  listUsersHandler,
  updateUserHandler,
  pendingMembersHandler,
  approveMemberHandler,
  rejectMemberHandler,
  listSocietiesHandler,
  updateSocietyHandler,
  listAuditLogsHandler,
  removeListingHandler,
} from '../controllers/admin.controller';

const router = Router();

router.use(authenticate, requireAdmin);

router.get('/dashboard', dashboardHandler);
router.get('/reports', listReportsHandler);
router.get('/reports/:reportId', getReportHandler);
router.patch('/reports/:reportId/review', reviewReportHandler);
router.get('/users', listUsersHandler);
router.patch('/users/:userId', updateUserHandler);
router.get('/members/pending', pendingMembersHandler);
router.post('/members/:memberId/approve', approveMemberHandler);
router.post('/members/:memberId/reject', rejectMemberHandler);
router.get('/audit-logs', listAuditLogsHandler);
router.post('/listings/:listingId/remove', removeListingHandler);

router.get('/societies', requireSuperAdmin, listSocietiesHandler);
router.patch('/societies/:societyId', requireSuperAdmin, updateSocietyHandler);

export default router;
