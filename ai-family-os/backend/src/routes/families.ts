import { Router, Response, NextFunction } from 'express';
import { validate } from '../middlewares/validate';
import { authMiddleware, AuthRequest } from '../middlewares/auth';
import { familyAccessMiddleware, FamilyRequest } from '../middlewares/familyAccess';
import {
  createFamilySchema,
  joinFamilySchema,
  createMemberSchema,
  updateMemberSchema,
} from '@family-os/shared';
import * as familyService from '../services/familyService';

const router = Router();

// 家族作成
router.post(
  '/',
  authMiddleware,
  validate(createFamilySchema),
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const family = await familyService.createFamily(req.body.name, req.userId!);
      res.status(201).json(family);
    } catch (error) {
      next(error);
    }
  },
);

// ユーザーの家族一覧
router.get(
  '/',
  authMiddleware,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const families = await familyService.getUserFamilies(req.userId!);
      res.json(families);
    } catch (error) {
      next(error);
    }
  },
);

// 招待コードで参加
router.post(
  '/join',
  authMiddleware,
  validate(joinFamilySchema),
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const family = await familyService.joinFamily(req.body.inviteCode, req.userId!);
      res.json(family);
    } catch (error) {
      next(error);
    }
  },
);

// 家族詳細
router.get(
  '/:familyId',
  authMiddleware,
  familyAccessMiddleware,
  async (req: FamilyRequest, res: Response, next: NextFunction) => {
    try {
      const family = await familyService.getFamily(req.familyId!);
      res.json(family);
    } catch (error) {
      next(error);
    }
  },
);

// メンバー一覧
router.get(
  '/:familyId/members',
  authMiddleware,
  familyAccessMiddleware,
  async (req: FamilyRequest, res: Response, next: NextFunction) => {
    try {
      const members = await familyService.getMembers(req.familyId!);
      res.json(members);
    } catch (error) {
      next(error);
    }
  },
);

// メンバー追加
router.post(
  '/:familyId/members',
  authMiddleware,
  familyAccessMiddleware,
  validate(createMemberSchema),
  async (req: FamilyRequest, res: Response, next: NextFunction) => {
    try {
      const member = await familyService.addMember(req.familyId!, req.body);
      res.status(201).json(member);
    } catch (error) {
      next(error);
    }
  },
);

// メンバー更新
router.put(
  '/:familyId/members/:memberId',
  authMiddleware,
  familyAccessMiddleware,
  validate(updateMemberSchema),
  async (req: FamilyRequest, res: Response, next: NextFunction) => {
    try {
      const member = await familyService.updateMember(req.params['memberId']!, req.body);
      res.json(member);
    } catch (error) {
      next(error);
    }
  },
);

// メンバー削除
router.delete(
  '/:familyId/members/:memberId',
  authMiddleware,
  familyAccessMiddleware,
  async (req: FamilyRequest, res: Response, next: NextFunction) => {
    try {
      await familyService.deleteMember(req.params['memberId']!);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  },
);

export default router;
