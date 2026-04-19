import { Request, Response, NextFunction } from 'express';
import * as riderService from './service';
import { sendSuccess } from '../../utils/response';

export async function getAll(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try { sendSuccess(res, 'Riders fetched', await riderService.getAllRiders()); } catch (err) { next(err); }
}

export async function getOne(req: Request, res: Response, next: NextFunction): Promise<void> {
  try { sendSuccess(res, 'Rider fetched', await riderService.getRiderById(req.params.id as string)); } catch (err) { next(err); }
}

export async function create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try { sendSuccess(res, 'Rider created', await riderService.createRider(req.body), 201); } catch (err) { next(err); }
}

export async function update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try { sendSuccess(res, 'Rider updated', await riderService.updateRider(req.params.id as string, req.body)); } catch (err) { next(err); }
}

export async function remove(req: Request, res: Response, next: NextFunction): Promise<void> {
  try { sendSuccess(res, 'Rider deleted', await riderService.deleteRider(req.params.id as string)); } catch (err) { next(err); }
}
