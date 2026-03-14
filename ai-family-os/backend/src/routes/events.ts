import { Router, Response, NextFunction } from 'express';
import { validate } from '../middlewares/validate';
import { authMiddleware, AuthRequest } from '../middlewares/auth';
import { familyAccessMiddleware, FamilyRequest } from '../middlewares/familyAccess';
import { createEventSchema, updateEventSchema } from '@family-os/shared';
import * as calendarService from '../services/calendarService';

const router = Router();

router.get(
  '/:familyId/events',
  authMiddleware,
  familyAccessMiddleware,
  async (req: FamilyRequest, res: Response, next: NextFunction) => {
    try {
      const { startDate, endDate, memberId, category } = req.query;
      const events = await calendarService.getEvents(
        req.familyId!,
        startDate as string,
        endDate as string,
        memberId as string | undefined,
        category as string | undefined,
      );
      res.json(events);
    } catch (error) {
      next(error);
    }
  },
);

router.post(
  '/:familyId/events',
  authMiddleware,
  familyAccessMiddleware,
  validate(createEventSchema),
  async (req: FamilyRequest & AuthRequest, res: Response, next: NextFunction) => {
    try {
      const event = await calendarService.createEvent(req.familyId!, req.userId!, req.body);
      res.status(201).json(event);
    } catch (error) {
      next(error);
    }
  },
);

router.put(
  '/:familyId/events/:eventId',
  authMiddleware,
  familyAccessMiddleware,
  validate(updateEventSchema),
  async (req: FamilyRequest, res: Response, next: NextFunction) => {
    try {
      const event = await calendarService.updateEvent(req.params['eventId']!, req.body);
      res.json(event);
    } catch (error) {
      next(error);
    }
  },
);

router.delete(
  '/:familyId/events/:eventId',
  authMiddleware,
  familyAccessMiddleware,
  async (req: FamilyRequest, res: Response, next: NextFunction) => {
    try {
      await calendarService.deleteEvent(req.params['eventId']!);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  },
);

export default router;
