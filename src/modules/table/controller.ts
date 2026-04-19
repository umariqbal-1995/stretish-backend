import { Request, Response, NextFunction } from 'express';
import * as tableService from './service';
import { sendSuccess } from '../../utils/response';

export async function getFloors(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try { sendSuccess(res, 'Floors fetched', await tableService.getAllFloors()); } catch (err) { next(err); }
}

export async function createFloor(req: Request, res: Response, next: NextFunction): Promise<void> {
  try { sendSuccess(res, 'Floor created', await tableService.createFloor(req.body.name as string), 201); } catch (err) { next(err); }
}

export async function updateFloor(req: Request, res: Response, next: NextFunction): Promise<void> {
  try { sendSuccess(res, 'Floor updated', await tableService.updateFloor(req.params.id as string, req.body.name as string)); } catch (err) { next(err); }
}

export async function deleteFloor(req: Request, res: Response, next: NextFunction): Promise<void> {
  try { sendSuccess(res, 'Floor deleted', await tableService.deleteFloor(req.params.id as string)); } catch (err) { next(err); }
}

export async function getTables(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try { sendSuccess(res, 'Tables fetched', await tableService.getAllTables()); } catch (err) { next(err); }
}

export async function getTable(req: Request, res: Response, next: NextFunction): Promise<void> {
  try { sendSuccess(res, 'Table fetched', await tableService.getTableById(req.params.id as string)); } catch (err) { next(err); }
}

export async function createTable(req: Request, res: Response, next: NextFunction): Promise<void> {
  try { sendSuccess(res, 'Table created', await tableService.createTable(req.body), 201); } catch (err) { next(err); }
}

export async function updateTable(req: Request, res: Response, next: NextFunction): Promise<void> {
  try { sendSuccess(res, 'Table updated', await tableService.updateTable(req.params.id as string, req.body)); } catch (err) { next(err); }
}

export async function deleteTable(req: Request, res: Response, next: NextFunction): Promise<void> {
  try { sendSuccess(res, 'Table deleted', await tableService.deleteTable(req.params.id as string)); } catch (err) { next(err); }
}

export async function moveOrder(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const order = await tableService.moveOrderToTable(req.params.id as string, req.body.newTableId as string);
    sendSuccess(res, 'Order moved to new table', order);
  } catch (err) { next(err); }
}
