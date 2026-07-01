import { Router } from 'express';
import { asyncHandler } from '../middleware/errorHandler';
import { sendSuccess } from '../utils/response';
import prisma from '../prisma/client';

const router = Router();

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const societies = await prisma.society.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
        slug: true,
        city: true,
        state: true,
        logoUrl: true,
      },
      orderBy: { name: 'asc' },
    });
    sendSuccess(res, societies);
  }),
);

export default router;
