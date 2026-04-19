import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { createRecipeSchema, updateRecipeSchema, menuItemIdSchema } from './validation';
import * as recipeController from './controller';

const router = Router();
router.use(authenticate, authorize('SYSTEM_ADMIN', 'MANAGER'));

router.get('/:menuItemId', validate(menuItemIdSchema), recipeController.getRecipe);
router.post('/:menuItemId', validate(createRecipeSchema), recipeController.createRecipe);
router.put('/:menuItemId', validate(updateRecipeSchema), recipeController.updateRecipe);
router.delete('/:menuItemId', validate(menuItemIdSchema), recipeController.deleteRecipe);

export default router;
