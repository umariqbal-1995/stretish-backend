import { Request, Response, NextFunction } from 'express';
import * as recipeService from './service';
import { sendSuccess } from '../../utils/response';

export async function getRecipe(req: Request, res: Response, next: NextFunction): Promise<void> {
  try { sendSuccess(res, 'Recipe fetched', await recipeService.getRecipeByMenuItemId(req.params.menuItemId as string)); } catch (err) { next(err); }
}

export async function createRecipe(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const recipe = await recipeService.createRecipe(req.params.menuItemId as string, req.body.items);
    sendSuccess(res, 'Recipe created', recipe, 201);
  } catch (err) { next(err); }
}

export async function updateRecipe(req: Request, res: Response, next: NextFunction): Promise<void> {
  try { sendSuccess(res, 'Recipe updated', await recipeService.updateRecipe(req.params.menuItemId as string, req.body.items)); } catch (err) { next(err); }
}

export async function deleteRecipe(req: Request, res: Response, next: NextFunction): Promise<void> {
  try { sendSuccess(res, 'Recipe deleted', await recipeService.deleteRecipe(req.params.menuItemId as string)); } catch (err) { next(err); }
}
