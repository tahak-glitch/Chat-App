# Phase 7 — Admin Panel

## What Was Built

Society-scoped and platform-wide admin tools for moderation, user management, report review, and analytics.

### Backend

| File | Purpose |
|------|---------|
| `src/middleware/requireAdmin.ts` | ADMIN / SUPER_ADMIN guards |
| `src/services/admin.service.ts` | Dashboard, reports, users, members, audit |
| `src/validators/admin.validator.ts` | Zod schemas |
| `src/controllers/admin.controller.ts` | HTTP handlers |
| `src/routes/admin.routes.ts` | API routes |

### Access Control

| Role | Scope |
|------|-------|
| `ADMIN` | Own society only |
| `SUPER_ADMIN` | All societies + platform settings |

Society admins cannot modify super admins or assign ADMIN role.

### API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/admin/dashboard` | Analytics overview |
| GET | `/admin/reports` | List reports (filtered) |
| GET | `/admin/reports/:id` | Report detail |
| PATCH | `/admin/reports/:id/review` | Resolve/dismiss report |
| GET | `/admin/users` | List society users |
| PATCH | `/admin/users/:id` | Change role / suspend |
| GET | `/admin/members/pending` | Pending society memberships |
| POST | `/admin/members/:id/approve` | Approve member + join groups |
| POST | `/admin/members/:id/reject` | Reject membership |
| GET | `/admin/audit-logs` | Admin action history |
| POST | `/admin/listings/:id/remove` | Remove listing |
| GET | `/admin/societies` | All societies (super admin) |
| PATCH | `/admin/societies/:id` | Update society (super admin) |

### Member Approval Flow

New society assignments create a `PENDING` `SocietyMember` record. Groups are joined only after admin approval. Existing approved members are unaffected.

### Audit Trail

All admin actions (report reviews, role changes, suspensions, listing removals) are logged to `audit_logs`.

### Mobile

| Screen | Feature |
|--------|---------|
| `admin/index.tsx` | Dashboard with stats + navigation |
| `admin/reports/` | Pending reports list + detail review |
| `admin/users.tsx` | Search users, change roles, suspend |
| `admin/members.tsx` | Approve/reject pending members |
| `admin/audit.tsx` | Audit log viewer |

Admin panel link appears on Profile for `ADMIN` and `SUPER_ADMIN` users.

### Demo Setup

After seeding, the first registered user is promoted to `SUPER_ADMIN`:

```bash
cd backend && npm run db:seed
```

To promote an existing user manually:

```sql
UPDATE users SET role = 'SUPER_ADMIN' WHERE email = 'your@email.com';
```

## Next Phase

**Phase 8 — UI polish**: Animations, skeleton loaders, micro-interactions, and visual refinements.
