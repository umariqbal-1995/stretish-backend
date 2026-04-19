import { Request, Response, NextFunction } from 'express';
import * as menuService from './service';
import { sendSuccess } from '../../utils/response';

export async function getCategories(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try { sendSuccess(res, 'Categories fetched', await menuService.getAllCategories()); } catch (err) { next(err); }
}

export async function createCategory(req: Request, res: Response, next: NextFunction): Promise<void> {
  try { sendSuccess(res, 'Category created', await menuService.createCategory(req.body.name as string), 201); } catch (err) { next(err); }
}

export async function updateCategory(req: Request, res: Response, next: NextFunction): Promise<void> {
  try { sendSuccess(res, 'Category updated', await menuService.updateCategory(req.params.id as string, req.body.name as string)); } catch (err) { next(err); }
}

export async function deleteCategory(req: Request, res: Response, next: NextFunction): Promise<void> {
  try { sendSuccess(res, 'Category deleted', await menuService.deleteCategory(req.params.id as string)); } catch (err) { next(err); }
}

export async function getMenuItems(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try { sendSuccess(res, 'Menu items fetched', await menuService.getAllMenuItems()); } catch (err) { next(err); }
}

export async function getMenuItem(req: Request, res: Response, next: NextFunction): Promise<void> {
  try { sendSuccess(res, 'Menu item fetched', await menuService.getMenuItemById(req.params.id as string)); } catch (err) { next(err); }
}

export async function createMenuItem(req: Request, res: Response, next: NextFunction): Promise<void> {
  try { sendSuccess(res, 'Menu item created', await menuService.createMenuItem(req.body), 201); } catch (err) { next(err); }
}

export async function updateMenuItem(req: Request, res: Response, next: NextFunction): Promise<void> {
  try { sendSuccess(res, 'Menu item updated', await menuService.updateMenuItem(req.params.id as string, req.body)); } catch (err) { next(err); }
}

export async function deleteMenuItem(req: Request, res: Response, next: NextFunction): Promise<void> {
  try { sendSuccess(res, 'Menu item deleted', await menuService.deleteMenuItem(req.params.id as string)); } catch (err) { next(err); }
}
