import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { addPaymentsSchema, orderIdSchema } from './validation';
import * as paymentController from './controller';

const router = Router();
router.use(authenticate);

router.get('/:orderId', validate(orderIdSchema), paymentController.getByOrder);
router.post('/:orderId', validate(addPaymentsSchema), paymentController.addPayments);

export default router;
