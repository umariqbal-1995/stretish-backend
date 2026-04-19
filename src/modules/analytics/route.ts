import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth.middleware';
import * as analyticsController from './controller';

const router = Router();
router.use(authenticate, authorize('SYSTEM_ADMIN', 'MANAGER'));

router.get('/dashboard', analyticsController.dashboard);
router.get('/sales/daily', analyticsController.dailySales);
router.get('/sales/monthly', analyticsController.monthlySales);
router.get('/expenses/daily', analyticsController.dailyExpenses);
router.get('/expenses/monthly', analyticsController.monthlyExpenses);
router.get('/orders/cancelled', analyticsController.cancelledOrders);
router.get('/delivery-charges', analyticsController.deliveryCharges);

export default router;
