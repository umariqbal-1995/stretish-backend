import { Request, Response, NextFunction } from 'express';
import * as orderService from './service';
import { sendSuccess } from '../../utils/response';
import { ForbiddenError } from '../../utils/errors';
import type { CreateOrderInput, UpdateOrderInput } from './types';

export async function list(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const filters = req.query as {
      status?: string;
      type?: string;
      tableId?: string;
      startDate?: string;
      endDate?: string;
      page?: string;
      limit?: string;
    };
    const result = await orderService.listOrders(filters);
    sendSuccess(res, 'Orders fetched', result.orders, 200, {
      total: result.total,
      page: result.page,
      limit: result.limit,
      pages: result.pages,
    });
  } catch (err) { next(err); }
}

export async function getOne(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    sendSuccess(res, 'Order fetched', await orderService.getOrderById(req.params.id as string));
  } catch (err) { next(err); }
}

export async function create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = req.user!;
    const input = req.body as CreateOrderInput;

    if (
      ((input.discount && input.discount > 0) || input.isComplimentary) &&
      user.role === 'CASHIER'
    ) {
      throw new ForbiddenError('CASHIER requires manager PIN to apply discounts or mark complimentary');
    }

    const order = await orderService.createOrder(input, user.id);
    sendSuccess(res, 'Order created', order, 201);
  } catch (err) { next(err); }
}

export async function update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const order = await orderService.updateOrder(req.params.id as string, req.body as UpdateOrderInput, req.user!.role);
    sendSuccess(res, 'Order updated', order);
  } catch (err) { next(err); }
}

export async function changeStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const order = await orderService.changeOrderStatus(req.params.id as string, req.body.status as string);
    sendSuccess(res, 'Order status updated', order);
  } catch (err) { next(err); }
}

export async function markComplimentary(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const order = await orderService.markAsComplimentary(req.params.id as string, req.user!.role);
    sendSuccess(res, 'Order marked as complimentary', order);
  } catch (err) { next(err); }
}

export async function cancel(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const order = await orderService.cancelOrder(req.params.id as string);
    sendSuccess(res, 'Order cancelled', order);
  } catch (err) { next(err); }
}
