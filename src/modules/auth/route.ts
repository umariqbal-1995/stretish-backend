import { Router } from 'express';
import { validate } from '../../middleware/validate.middleware';
import { authenticate } from '../../middleware/auth.middleware';
import { loginSchema, verifyPinSchema } from './validation';
import * as authController from './controller';

const router = Router();

router.post('/login', validate(loginSchema), authController.login);
router.post('/verify-pin', authenticate, validate(verifyPinSchema), authController.verifyManagerPin);

export default router;
