import { Router } from 'express';
import authRoutes from './auth';
import familyRoutes from './families';
import eventRoutes from './events';
import taskRoutes from './tasks';
import newsletterRoutes from './newsletters';
import mealRoutes from './meals';
import shoppingRoutes from './shopping';
import notificationRoutes from './notifications';
import chatRoutes from './chat';

const router = Router();

router.use('/auth', authRoutes);
router.use('/families', familyRoutes);
router.use('/families', eventRoutes);
router.use('/families', taskRoutes);
router.use('/families', newsletterRoutes);
router.use('/families', mealRoutes);
router.use('/families', shoppingRoutes);
router.use('/notifications', notificationRoutes);
router.use('/families', chatRoutes);

export default router;
