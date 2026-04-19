import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import {
  createInventoryItemSchema, updateInventoryItemSchema, adjustStockSchema, idSchema,
} from './validation';
import * as inventoryController from './controller';

const router = Router();
router.use(authenticate, authorize('SYSTEM_ADMIN', 'MANAGER'));

router.get('/', inventoryController.getAll);
router.get('/:id', validate(idSchema), inventoryController.getOne);
router.post('/', validate(createInventoryItemSchema), inventoryController.create);
router.patch('/:id', validate(updateInventoryItemSchema), inventoryController.update);
router.patch('/:id/adjust', validate(adjustStockSchema), inventoryController.adjustStock);
router.delete('/:id', validate(idSchema), inventoryController.remove);

export default router;
