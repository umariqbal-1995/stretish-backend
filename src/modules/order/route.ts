import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import {
  createOrderSchema, updateOrderSchema, changeStatusSchema,
  listOrdersSchema, idSchema, markComplimentarySchema,
} from './validation';
import * as orderController from './controller';

const router = Router();
router.use(authenticate);

router.get('/', validate(listOrdersSchema), orderController.list);
router.get('/:id', validate(idSchema), orderController.getOne);

router.post(
  '/',
  authorize('SYSTEM_ADMIN', 'MANAGER', 'CASHIER', 'WAITER'),
  validate(createOrderSchema),
  orderController.create
);

router.patch(
  '/:id',
  authorize('SYSTEM_ADMIN', 'MANAGER', 'CASHIER'),
  validate(updateOrderSchema),
  orderController.update
);

router.patch(
  '/:id/status',
  authorize('SYSTEM_ADMIN', 'MANAGER', 'CASHIER'),
  validate(changeStatusSchema),
  orderController.changeStatus
);

router.patch(
  '/:id/complimentary',
  authorize('SYSTEM_ADMIN', 'MANAGER'),
  validate(markComplimentarySchema),
  orderController.markComplimentary
);

router.delete(
  '/:id',
  authorize('SYSTEM_ADMIN', 'MANAGER', 'CASHIER'),
  validate(idSchema),
  orderController.cancel
);

export default router;
