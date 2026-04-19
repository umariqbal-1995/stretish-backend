import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import {
  createFloorSchema, createTableSchema, updateTableSchema, moveOrderSchema, idSchema,
} from './validation';
import * as tableController from './controller';

const router = Router();
router.use(authenticate);

// Floors
router.get('/floors', tableController.getFloors);
router.post('/floors', authorize('SYSTEM_ADMIN', 'MANAGER'), validate(createFloorSchema), tableController.createFloor);
router.patch('/floors/:id', authorize('SYSTEM_ADMIN', 'MANAGER'), tableController.updateFloor);
router.delete('/floors/:id', authorize('SYSTEM_ADMIN', 'MANAGER'), validate(idSchema), tableController.deleteFloor);

// Tables
router.get('/', tableController.getTables);
router.get('/:id', validate(idSchema), tableController.getTable);
router.post('/', authorize('SYSTEM_ADMIN', 'MANAGER'), validate(createTableSchema), tableController.createTable);
router.patch('/:id', authorize('SYSTEM_ADMIN', 'MANAGER'), validate(updateTableSchema), tableController.updateTable);
router.delete('/:id', authorize('SYSTEM_ADMIN', 'MANAGER'), validate(idSchema), tableController.deleteTable);

// Move order to another table
router.patch('/orders/:id/move', authorize('MANAGER', 'CASHIER', 'WAITER'), validate(moveOrderSchema), tableController.moveOrder);

export default router;
