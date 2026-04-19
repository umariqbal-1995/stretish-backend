import prisma from '../../config/prisma';
import { NotFoundError } from '../../utils/errors';

export async function getAllExpenses(startDate?: string, endDate?: string) {
  const where: Record<string, unknown> = {};
  if (startDate || endDate) {
    where.createdAt = {
      ...(startDate ? { gte: new Date(startDate) } : {}),
      ...(endDate ? { lte: new Date(endDate) } : {}),
    };
  }
  return prisma.expense.findMany({ where, orderBy: { createdAt: 'desc' } });
}

export async function getExpenseById(id: string) {
  const expense = await prisma.expense.findUnique({ where: { id } });
  if (!expense) throw new NotFoundError('Expense');
  return expense;
}

export async function createExpense(data: {
  title: string;
  amount: number;
  description?: string;
}) {
  return prisma.expense.create({ data });
}

export async function deleteExpense(id: string) {
  await getExpenseById(id);
  return prisma.expense.delete({ where: { id } });
}
