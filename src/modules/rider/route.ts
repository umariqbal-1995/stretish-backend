import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { createRiderSchema, updateRiderSchema, idSchema } from './validation';
import * as riderController from './controller';

const router = Router();
router.use(authenticate);

router.get('/', riderController.getAll);
router.get('/:id', validate(idSchema), riderController.getOne);
router.post('/', authorize('SYSTEM_ADMIN', 'MANAGER'), validate(createRiderSchema), riderController.create);
router.patch('/:id', authorize('SYSTEM_ADMIN', 'MANAGER'), validate(updateRiderSchema), riderController.update);
router.delete('/:id', authorize('SYSTEM_ADMIN', 'MANAGER'), validate(idSchema), riderController.remove);

export default router;
