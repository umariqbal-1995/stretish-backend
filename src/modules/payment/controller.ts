import { Request, Response, NextFunction } from 'express';
import * as paymentService from './service';
import { sendSuccess } from '../../utils/response';

export async function getByOrder(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    sendSuccess(res, 'Payments fetched', await paymentService.getPaymentsByOrder(req.params.orderId as string));
  } catch (err) { next(err); }
}

export async function addPayments(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await paymentService.addPayments(req.params.orderId as string, req.body.payments);
    sendSuccess(res, 'Payments added', result, 201);
  } catch (err) { next(err); }
}
