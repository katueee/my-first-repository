import { Router, Request, Response, NextFunction } from 'express';
import { validate } from '../middlewares/validate';
import { authMiddleware, AuthRequest } from '../middlewares/auth';
import { loginSchema, signupSchema, refreshTokenSchema } from '@family-os/shared';
import * as authService from '../services/authService';

const router = Router();

router.post(
  '/signup',
  validate(signupSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, password, displayName } = req.body;
      const result = await authService.signup(email, password, displayName);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  },
);

router.post(
  '/login',
  validate(loginSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, password } = req.body;
      const result = await authService.login(email, password);
      res.json(result);
    } catch (error) {
      next(error);
    }
  },
);

router.post(
  '/refresh',
  validate(refreshTokenSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { refreshToken } = req.body;
      const tokens = await authService.refreshToken(refreshToken);
      res.json(tokens);
    } catch (error) {
      next(error);
    }
  },
);

router.get(
  '/me',
  authMiddleware,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const user = await authService.getMe(req.userId!);
      res.json(user);
    } catch (error) {
      next(error);
    }
  },
);

export default router;
