import { Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from './auth';
import { ForbiddenError, NotFoundError } from '../utils/errors';

const prisma = new PrismaClient();

export interface FamilyRequest extends AuthRequest {
  familyId?: string;
}

export function familyAccessMiddleware(
  req: FamilyRequest,
  _res: Response,
  next: NextFunction,
): void {
  const familyId = req.params['familyId'];
  const userId = req.userId;

  if (!familyId || !userId) {
    throw new ForbiddenError();
  }

  prisma.familyMember
    .findFirst({
      where: { familyId, userId },
    })
    .then((member) => {
      if (!member) {
        throw new NotFoundError('家族', familyId);
      }
      req.familyId = familyId;
      next();
    })
    .catch(next);
}
