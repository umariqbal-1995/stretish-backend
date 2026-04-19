import { Request, Response, NextFunction } from 'express';
import * as authService from './service';
import { sendSuccess } from '../../utils/response';

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { phone, password } = req.body as { phone: string; password: string };
    const result = await authService.login(phone, password);
    sendSuccess(res, 'Login successful', result);
  } catch (err) {
    next(err);
  }
}

export async function verifyManagerPin(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { pin } = req.body as { pin: string };
    await authService.verifyManagerPin(pin);
    sendSuccess(res, 'PIN verified');
  } catch (err) {
    next(err);
  }
}
