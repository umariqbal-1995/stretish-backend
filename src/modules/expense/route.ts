import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { createExpenseSchema, idSchema } from './validation';
import * as expenseController from './controller';

const router = Router();
router.use(authenticate, authorize('SYSTEM_ADMIN', 'MANAGER'));

router.get('/', expenseController.getAll);
router.post('/', validate(createExpenseSchema), expenseController.create);
router.delete('/:id', validate(idSchema), expenseController.remove);

export default router;
