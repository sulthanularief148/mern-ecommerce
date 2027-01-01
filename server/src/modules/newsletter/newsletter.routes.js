import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/database.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendResponse } from '../../utils/ApiResponse.js';
import { validateBody } from '../../middlewares/validate.middleware.js';
import { requireAuth, requireAdmin } from '../../middlewares/auth.middleware.js';
import { contactLimiter } from '../../middlewares/rateLimiters.js';

const router = Router();

const subscribeSchema = z.object({
    email: z.string().trim().toLowerCase().email('Enter a valid email address').max(190),
});

// Saying the same thing for a new and an already listed address keeps this
// from revealing who is on the list.
router.post('/', contactLimiter, validateBody(subscribeSchema), asyncHandler(async (req, res) => {
    const { email } = req.body;
    await prisma.newsletterSubscriber.upsert({ where: { email }, update: {}, create: { email } });
    sendResponse(res, 201, null, "You're on the list");
}));

router.get('/admin/list', requireAuth, requireAdmin, asyncHandler(async (req, res) => {
    const subscribers = await prisma.newsletterSubscriber.findMany({ orderBy: { createdAt: 'desc' } });
    sendResponse(res, 200, { subscribers }, 'Subscribers fetched');
}));

router.delete('/admin/:id', requireAuth, requireAdmin, asyncHandler(async (req, res) => {
    await prisma.newsletterSubscriber.deleteMany({ where: { id: req.params.id } });
    sendResponse(res, 200, null, 'Subscriber removed');
}));

export default router;
