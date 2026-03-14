import { Router, Response, NextFunction } from 'express';
import { authMiddleware, AuthRequest } from '../middlewares/auth';
import * as notificationService from '../services/notificationService';

const router = Router();

router.get(
  '/',
  authMiddleware,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { isRead, limit, offset } = req.query;
      const result = await notificationService.getNotifications(
        req.userId!,
        isRead !== undefined ? isRead === 'true' : undefined,
        limit ? parseInt(limit as string, 10) : 20,
        offset ? parseInt(offset as string, 10) : 0,
      );
      res.json(result);
    } catch (error) {
      next(error);
    }
  },
);

router.patch(
  '/:notificationId/read',
  authMiddleware,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const notification = await notificationService.markAsRead(req.params['notificationId']!);
      res.json(notification);
    } catch (error) {
      next(error);
    }
  },
);

router.patch(
  '/read-all',
  authMiddleware,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      await notificationService.markAllAsRead(req.userId!);
      res.json({ success: true });
    } catch (error) {
      next(error);
    }
  },
);

export default router;
