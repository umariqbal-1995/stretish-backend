import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { createUserSchema, updateUserSchema, userIdSchema } from './validation';
import * as userController from './controller';

const router = Router();

router.use(authenticate, authorize('SYSTEM_ADMIN', 'MANAGER'));

router.get('/', userController.getAll);
router.get('/:id', validate(userIdSchema), userController.getOne);
router.post('/', authorize('SYSTEM_ADMIN'), validate(createUserSchema), userController.create);
router.patch('/:id', authorize('SYSTEM_ADMIN'), validate(updateUserSchema), userController.update);
router.delete('/:id', authorize('SYSTEM_ADMIN'), validate(userIdSchema), userController.remove);

export default router;
