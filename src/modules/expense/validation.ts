import { z } from 'zod';

const fkId = z.string().min(1);

export const createExpenseSchema = z.object({
  body: z.object({
    title: z.string().min(1),
    amount: z.number().positive(),
    description: z.string().optional(),
  }),
});

export const listExpensesSchema = z.object({
  query: z.object({
    startDate: z.string().optional(),
    endDate: z.string().optional(),
  }),
});

export const idSchema = z.object({
  params: z.object({ id: fkId }),
});
