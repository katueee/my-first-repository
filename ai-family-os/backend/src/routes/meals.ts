import { Router, Response, NextFunction } from 'express';
import { validate } from '../middlewares/validate';
import { authMiddleware } from '../middlewares/auth';
import { familyAccessMiddleware, FamilyRequest } from '../middlewares/familyAccess';
import { createMealPlanSchema, mealSuggestionSchema } from '@family-os/shared';
import * as mealService from '../services/mealService';

const router = Router();

router.get(
  '/:familyId/meals',
  authMiddleware,
  familyAccessMiddleware,
  async (req: FamilyRequest, res: Response, next: NextFunction) => {
    try {
      const { startDate, endDate } = req.query;
      const plans = await mealService.getMealPlans(
        req.familyId!,
        startDate as string,
        endDate as string,
      );
      res.json(plans);
    } catch (error) {
      next(error);
    }
  },
);

router.post(
  '/:familyId/meals',
  authMiddleware,
  familyAccessMiddleware,
  validate(createMealPlanSchema),
  async (req: FamilyRequest, res: Response, next: NextFunction) => {
    try {
      const plan = await mealService.createMealPlan(req.familyId!, req.body);
      res.status(201).json(plan);
    } catch (error) {
      next(error);
    }
  },
);

router.post(
  '/:familyId/meals/suggest',
  authMiddleware,
  familyAccessMiddleware,
  validate(mealSuggestionSchema),
  async (req: FamilyRequest, res: Response, next: NextFunction) => {
    try {
      const suggestions = await mealService.suggestMeal(req.familyId!, req.body);
      res.json(suggestions);
    } catch (error) {
      next(error);
    }
  },
);

router.put(
  '/:familyId/meals/:mealPlanId',
  authMiddleware,
  familyAccessMiddleware,
  validate(createMealPlanSchema),
  async (req: FamilyRequest, res: Response, next: NextFunction) => {
    try {
      const plan = await mealService.updateMealPlan(req.params['mealPlanId']!, req.body);
      res.json(plan);
    } catch (error) {
      next(error);
    }
  },
);

export default router;
