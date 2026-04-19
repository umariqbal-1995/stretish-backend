import { z } from 'zod';

const fkId = z.string().min(1);

const recipeItemSchema = z.object({
  inventoryItemId: fkId,
  quantity: z.number().positive(),
});

export const createRecipeSchema = z.object({
  params: z.object({ menuItemId: fkId }),
  body: z.object({ items: z.array(recipeItemSchema).min(1) }),
});

export const updateRecipeSchema = z.object({
  params: z.object({ menuItemId: fkId }),
  body: z.object({ items: z.array(recipeItemSchema).min(1) }),
});

export const menuItemIdSchema = z.object({
  params: z.object({ menuItemId: fkId }),
});
