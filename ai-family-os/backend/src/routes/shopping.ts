import { Router, Response, NextFunction } from 'express';
import { validate } from '../middlewares/validate';
import { authMiddleware, AuthRequest } from '../middlewares/auth';
import { familyAccessMiddleware, FamilyRequest } from '../middlewares/familyAccess';
import { createShoppingListSchema, addShoppingItemSchema, generateShoppingListSchema } from '@family-os/shared';
import * as shoppingService from '../services/shoppingService';

const router = Router();

router.get(
  '/:familyId/shopping-lists',
  authMiddleware,
  familyAccessMiddleware,
  async (req: FamilyRequest, res: Response, next: NextFunction) => {
    try {
      const lists = await shoppingService.getShoppingLists(req.familyId!);
      res.json(lists);
    } catch (error) {
      next(error);
    }
  },
);

router.post(
  '/:familyId/shopping-lists',
  authMiddleware,
  familyAccessMiddleware,
  validate(createShoppingListSchema),
  async (req: FamilyRequest & AuthRequest, res: Response, next: NextFunction) => {
    try {
      const list = await shoppingService.createShoppingList(req.familyId!, req.userId!, req.body.name);
      res.status(201).json(list);
    } catch (error) {
      next(error);
    }
  },
);

router.post(
  '/:familyId/shopping-lists/generate',
  authMiddleware,
  familyAccessMiddleware,
  validate(generateShoppingListSchema),
  async (req: FamilyRequest & AuthRequest, res: Response, next: NextFunction) => {
    try {
      const list = await shoppingService.generateFromMeals(
        req.familyId!,
        req.userId!,
        req.body.startDate,
        req.body.endDate,
        req.body.name,
      );
      res.status(201).json(list);
    } catch (error) {
      next(error);
    }
  },
);

router.post(
  '/:familyId/shopping-lists/:listId/items',
  authMiddleware,
  familyAccessMiddleware,
  validate(addShoppingItemSchema),
  async (req: FamilyRequest, res: Response, next: NextFunction) => {
    try {
      const item = await shoppingService.addItem(
        req.params['listId']!,
        req.body.name,
        req.body.quantity,
        req.body.category,
      );
      res.status(201).json(item);
    } catch (error) {
      next(error);
    }
  },
);

router.patch(
  '/:familyId/shopping-lists/:listId/items/:itemId',
  authMiddleware,
  familyAccessMiddleware,
  async (req: FamilyRequest, res: Response, next: NextFunction) => {
    try {
      const item = await shoppingService.updateItem(req.params['itemId']!, req.body);
      res.json(item);
    } catch (error) {
      next(error);
    }
  },
);

router.delete(
  '/:familyId/shopping-lists/:listId/items/:itemId',
  authMiddleware,
  familyAccessMiddleware,
  async (req: FamilyRequest, res: Response, next: NextFunction) => {
    try {
      await shoppingService.deleteItem(req.params['itemId']!);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  },
);

export default router;
