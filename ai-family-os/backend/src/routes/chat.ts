import { Router, Response, NextFunction } from 'express';
import { authMiddleware, AuthRequest } from '../middlewares/auth';
import { familyAccessMiddleware, FamilyRequest } from '../middlewares/familyAccess';
import * as chatService from '../services/chatService';
import { ValidationError } from '../utils/errors';

const router = Router();

router.get(
  '/:familyId/chat/sessions',
  authMiddleware,
  familyAccessMiddleware,
  async (req: FamilyRequest & AuthRequest, res: Response, next: NextFunction) => {
    try {
      const sessions = await chatService.getSessions(req.familyId!, req.userId!);
      res.json(sessions);
    } catch (error) {
      next(error);
    }
  },
);

router.post(
  '/:familyId/chat/sessions',
  authMiddleware,
  familyAccessMiddleware,
  async (req: FamilyRequest & AuthRequest, res: Response, next: NextFunction) => {
    try {
      const session = await chatService.createSession(req.familyId!, req.userId!);
      res.status(201).json(session);
    } catch (error) {
      next(error);
    }
  },
);

router.get(
  '/:familyId/chat/sessions/:sessionId/messages',
  authMiddleware,
  familyAccessMiddleware,
  async (req: FamilyRequest, res: Response, next: NextFunction) => {
    try {
      const messages = await chatService.getMessages(req.params['sessionId']!);
      res.json(messages);
    } catch (error) {
      next(error);
    }
  },
);

router.post(
  '/:familyId/chat/sessions/:sessionId/messages',
  authMiddleware,
  familyAccessMiddleware,
  async (req: FamilyRequest, res: Response, next: NextFunction) => {
    try {
      const { content } = req.body;
      if (!content || typeof content !== 'string') {
        throw new ValidationError('メッセージを入力してください');
      }
      const result = await chatService.sendMessage(
        req.params['sessionId']!,
        req.familyId!,
        content,
      );
      res.json(result);
    } catch (error) {
      next(error);
    }
  },
);

export default router;
