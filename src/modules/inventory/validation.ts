import { z } from 'zod';

const fkId = z.string().min(1);

export const createInventoryItemSchema = z.object({
  body: z.object({
    name: z.string().min(1),
    quantity: z.number().min(0),
    unit: z.enum(['kg', 'liter', 'pcs']).default('pcs'),
  }),
});

export const updateInventoryItemSchema = z.object({
  params: z.object({ id: fkId }),
  body: z.object({
    name: z.string().min(1).optional(),
    quantity: z.number().optional(),
    unit: z.enum(['kg', 'liter', 'pcs']).optional(),
  }),
});

export const adjustStockSchema = z.object({
  params: z.object({ id: fkId }),
  body: z.object({
    adjustment: z.number(),
    reason: z.string().optional(),
  }),
});

export const idSchema = z.object({
  params: z.object({ id: fkId }),
});
