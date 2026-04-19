import { Request, Response, NextFunction } from 'express';
import * as expenseService from './service';
import { sendSuccess } from '../../utils/response';

export async function getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { startDate, endDate } = req.query as { startDate?: string; endDate?: string };
    sendSuccess(res, 'Expenses fetched', await expenseService.getAllExpenses(startDate, endDate));
  } catch (err) { next(err); }
}

export async function create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try { sendSuccess(res, 'Expense created', await expenseService.createExpense(req.body), 201); } catch (err) { next(err); }
}

export async function remove(req: Request, res: Response, next: NextFunction): Promise<void> {
  try { sendSuccess(res, 'Expense deleted', await expenseService.deleteExpense(req.params.id as string)); } catch (err) { next(err); }
}
