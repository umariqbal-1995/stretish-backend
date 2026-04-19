import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import {
  createCategorySchema, updateCategorySchema,
  createMenuItemSchema, updateMenuItemSchema, idSchema,
} from './validation';
import * as menuController from './controller';

const router = Router();

router.use(authenticate);

// Categories
router.get('/categories', menuController.getCategories);
router.post('/categories', authorize('SYSTEM_ADMIN', 'MANAGER'), validate(createCategorySchema), menuController.createCategory);
router.patch('/categories/:id', authorize('SYSTEM_ADMIN', 'MANAGER'), validate(updateCategorySchema), menuController.updateCategory);
router.delete('/categories/:id', authorize('SYSTEM_ADMIN', 'MANAGER'), validate(idSchema), menuController.deleteCategory);

// Menu items
router.get('/items', menuController.getMenuItems);
router.get('/items/:id', validate(idSchema), menuController.getMenuItem);
router.post('/items', authorize('SYSTEM_ADMIN', 'MANAGER'), validate(createMenuItemSchema), menuController.createMenuItem);
router.patch('/items/:id', authorize('SYSTEM_ADMIN', 'MANAGER'), validate(updateMenuItemSchema), menuController.updateMenuItem);
router.delete('/items/:id', authorize('SYSTEM_ADMIN', 'MANAGER'), validate(idSchema), menuController.deleteMenuItem);

export default router;
