import { Request, Response, NextFunction } from 'express';
import * as inventoryService from './service';
import { sendSuccess } from '../../utils/response';

export async function getAll(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try { sendSuccess(res, 'Inventory items fetched', await inventoryService.getAllInventoryItems()); } catch (err) { next(err); }
}

export async function getOne(req: Request, res: Response, next: NextFunction): Promise<void> {
  try { sendSuccess(res, 'Inventory item fetched', await inventoryService.getInventoryItemById(req.params.id as string)); } catch (err) { next(err); }
}

export async function create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try { sendSuccess(res, 'Inventory item created', await inventoryService.createInventoryItem(req.body), 201); } catch (err) { next(err); }
}

export async function update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try { sendSuccess(res, 'Inventory item updated', await inventoryService.updateInventoryItem(req.params.id as string, req.body)); } catch (err) { next(err); }
}

export async function remove(req: Request, res: Response, next: NextFunction): Promise<void> {
  try { sendSuccess(res, 'Inventory item deleted', await inventoryService.deleteInventoryItem(req.params.id as string)); } catch (err) { next(err); }
}

export async function adjustStock(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { adjustment, reason } = req.body as { adjustment: number; reason?: string };
    const item = await inventoryService.adjustStock(req.params.id as string, adjustment, reason);
    sendSuccess(res, 'Stock adjusted', item);
  } catch (err) { next(err); }
}
