import { Request, Response, NextFunction } from 'express';
import * as analyticsService from './service';
import { sendSuccess } from '../../utils/response';
import { AppError } from '../../utils/errors';

export async function dailySales(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const date = (req.query.date as string) || new Date().toISOString().split('T')[0];
    sendSuccess(res, 'Daily sales', await analyticsService.getDailySales(date));
  } catch (err) { next(err); }
}

export async function monthlySales(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const year = parseInt(req.query.year as string || String(new Date().getFullYear()), 10);
    const month = parseInt(req.query.month as string || String(new Date().getMonth() + 1), 10);
    sendSuccess(res, 'Monthly sales', await analyticsService.getMonthlySales(year, month));
  } catch (err) { next(err); }
}

export async function dailyExpenses(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const date = (req.query.date as string) || new Date().toISOString().split('T')[0];
    sendSuccess(res, 'Daily expenses', await analyticsService.getDailyExpenses(date));
  } catch (err) { next(err); }
}

export async function monthlyExpenses(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const year = parseInt(req.query.year as string || String(new Date().getFullYear()), 10);
    const month = parseInt(req.query.month as string || String(new Date().getMonth() + 1), 10);
    sendSuccess(res, 'Monthly expenses', await analyticsService.getMonthlyExpenses(year, month));
  } catch (err) { next(err); }
}

export async function cancelledOrders(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const period = req.query.period as 'daily' | 'monthly';
    if (!['daily', 'monthly'].includes(period)) {
      throw new AppError('period must be "daily" or "monthly"', 400);
    }
    const date = req.query.date as string | undefined;
    const year = req.query.year ? parseInt(req.query.year as string, 10) : undefined;
    const month = req.query.month ? parseInt(req.query.month as string, 10) : undefined;
    sendSuccess(res, 'Cancelled orders', await analyticsService.getCancelledOrders(period, date, year, month));
  } catch (err) { next(err); }
}

export async function deliveryCharges(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const startDate = req.query.startDate as string || new Date().toISOString().split('T')[0];
    const endDate = req.query.endDate as string || new Date().toISOString().split('T')[0];
    sendSuccess(res, 'Delivery charges', await analyticsService.getDeliveryChargesSummary(startDate, endDate));
  } catch (err) { next(err); }
}

export async function dashboard(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    sendSuccess(res, 'Dashboard summary', await analyticsService.getDashboardSummary());
  } catch (err) { next(err); }
}
