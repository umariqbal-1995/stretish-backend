import { z } from 'zod';

const fkId = z.string().min(1);

export const createCategorySchema = z.object({
  body: z.object({ name: z.string().min(1) }),
});

export const updateCategorySchema = z.object({
  params: z.object({ id: fkId }),
  body: z.object({ name: z.string().min(1) }),
});

export const createMenuItemSchema = z.object({
  body: z.object({
    name: z.string().min(1),
    price: z.number().positive(),
    categoryId: fkId,
    isAvailable: z.boolean().optional(),
  }),
});

export const updateMenuItemSchema = z.object({
  params: z.object({ id: fkId }),
  body: z.object({
    name: z.string().min(1).optional(),
    price: z.number().positive().optional(),
    categoryId: fkId.optional(),
    isAvailable: z.boolean().optional(),
  }),
});

export const idSchema = z.object({
  params: z.object({ id: fkId }),
});
