import { Response } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../middleware/errorHandler';
import { sendSuccess } from '../utils/response';
import { devLogin } from '../services/dev-auth.service';

const devLoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const devLoginHandler = asyncHandler(async (req, res: Response) => {
  const { email, password } = devLoginSchema.parse(req.body);
  const result = await devLogin(email, password);
  sendSuccess(res, result);
});
