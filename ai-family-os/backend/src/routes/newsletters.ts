import { Router, Response, NextFunction } from 'express';
import multer from 'multer';
import { validate } from '../middlewares/validate';
import { authMiddleware, AuthRequest } from '../middlewares/auth';
import { familyAccessMiddleware, FamilyRequest } from '../middlewares/familyAccess';
import { confirmExtractionSchema } from '@family-os/shared';
import { config } from '../config';
import { ValidationError } from '../utils/errors';
import * as newsletterService from '../services/newsletterService';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: config.upload.maxFileSize },
  fileFilter: (_req, file, cb) => {
    if (config.upload.allowedMimeTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new ValidationError('対応していないファイル形式です。JPEG, PNG, WebP, HEICに対応しています。'));
    }
  },
});

const router = Router();

// おたよりアップロード
router.post(
  '/:familyId/newsletters',
  authMiddleware,
  familyAccessMiddleware,
  upload.single('image'),
  async (req: FamilyRequest & AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.file) {
        throw new ValidationError('画像ファイルを選択してください');
      }
      const newsletter = await newsletterService.uploadNewsletter(
        req.familyId!,
        req.userId!,
        req.file,
        req.body.title,
        req.body.relatedMemberId,
      );
      res.status(201).json(newsletter);
    } catch (error) {
      next(error);
    }
  },
);

// おたより一覧
router.get(
  '/:familyId/newsletters',
  authMiddleware,
  familyAccessMiddleware,
  async (req: FamilyRequest, res: Response, next: NextFunction) => {
    try {
      const newsletters = await newsletterService.getNewsletters(req.familyId!);
      res.json(newsletters);
    } catch (error) {
      next(error);
    }
  },
);

// おたより詳細
router.get(
  '/:familyId/newsletters/:newsletterId',
  authMiddleware,
  familyAccessMiddleware,
  async (req: FamilyRequest, res: Response, next: NextFunction) => {
    try {
      const newsletter = await newsletterService.getNewsletter(req.params['newsletterId']!);
      res.json(newsletter);
    } catch (error) {
      next(error);
    }
  },
);

// AI解析
router.post(
  '/:familyId/newsletters/:newsletterId/analyze',
  authMiddleware,
  familyAccessMiddleware,
  async (req: FamilyRequest, res: Response, next: NextFunction) => {
    try {
      const result = await newsletterService.analyzeNewsletter(req.params['newsletterId']!);
      res.json(result);
    } catch (error) {
      next(error);
    }
  },
);

// 解析結果確認
router.put(
  '/:familyId/newsletters/:newsletterId/extractions/:extractionId/confirm',
  authMiddleware,
  familyAccessMiddleware,
  validate(confirmExtractionSchema),
  async (req: FamilyRequest, res: Response, next: NextFunction) => {
    try {
      const result = await newsletterService.confirmExtraction(
        req.params['extractionId']!,
        req.body.isConfirmed,
        req.body.registerToCalendar,
        req.body.modifications,
      );
      res.json(result);
    } catch (error) {
      next(error);
    }
  },
);

export default router;
