import { Router, Response, NextFunction } from 'express';
import { validate } from '../middlewares/validate';
import { authMiddleware, AuthRequest } from '../middlewares/auth';
import { familyAccessMiddleware, FamilyRequest } from '../middlewares/familyAccess';
import { createTaskSchema, updateTaskSchema, updateTaskStatusSchema } from '@family-os/shared';
import * as taskService from '../services/taskService';

const router = Router();

router.get(
  '/:familyId/tasks',
  authMiddleware,
  familyAccessMiddleware,
  async (req: FamilyRequest, res: Response, next: NextFunction) => {
    try {
      const { status, assigneeId, category } = req.query;
      const tasks = await taskService.getTasks(
        req.familyId!,
        status as string | undefined,
        assigneeId as string | undefined,
        category as string | undefined,
      );
      res.json(tasks);
    } catch (error) {
      next(error);
    }
  },
);

router.post(
  '/:familyId/tasks',
  authMiddleware,
  familyAccessMiddleware,
  validate(createTaskSchema),
  async (req: FamilyRequest & AuthRequest, res: Response, next: NextFunction) => {
    try {
      const task = await taskService.createTask(req.familyId!, req.userId!, req.body);
      res.status(201).json(task);
    } catch (error) {
      next(error);
    }
  },
);

router.put(
  '/:familyId/tasks/:taskId',
  authMiddleware,
  familyAccessMiddleware,
  validate(updateTaskSchema),
  async (req: FamilyRequest, res: Response, next: NextFunction) => {
    try {
      const task = await taskService.updateTask(req.params['taskId']!, req.body);
      res.json(task);
    } catch (error) {
      next(error);
    }
  },
);

router.patch(
  '/:familyId/tasks/:taskId/status',
  authMiddleware,
  familyAccessMiddleware,
  validate(updateTaskStatusSchema),
  async (req: FamilyRequest, res: Response, next: NextFunction) => {
    try {
      const task = await taskService.updateTaskStatus(req.params['taskId']!, req.body.status);
      res.json(task);
    } catch (error) {
      next(error);
    }
  },
);

router.delete(
  '/:familyId/tasks/:taskId',
  authMiddleware,
  familyAccessMiddleware,
  async (req: FamilyRequest, res: Response, next: NextFunction) => {
    try {
      await taskService.deleteTask(req.params['taskId']!);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  },
);

export default router;
