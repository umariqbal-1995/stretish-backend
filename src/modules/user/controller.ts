import { Request, Response, NextFunction } from 'express';
import * as userService from './service';
import { sendSuccess } from '../../utils/response';

export async function getAll(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try { sendSuccess(res, 'Users fetched', await userService.getAllUsers()); } catch (err) { next(err); }
}

export async function getOne(req: Request, res: Response, next: NextFunction): Promise<void> {
  try { sendSuccess(res, 'User fetched', await userService.getUserById(req.params.id as string)); } catch (err) { next(err); }
}

export async function create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try { sendSuccess(res, 'User created', await userService.createUser(req.body), 201); } catch (err) { next(err); }
}

export async function update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try { sendSuccess(res, 'User updated', await userService.updateUser(req.params.id as string, req.body)); } catch (err) { next(err); }
}

export async function remove(req: Request, res: Response, next: NextFunction): Promise<void> {
  try { sendSuccess(res, 'User deactivated', await userService.deleteUser(req.params.id as string)); } catch (err) { next(err); }
}
