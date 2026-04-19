import { z } from 'zod';

const fkId = z.string().min(1);

export const createFloorSchema = z.object({
  body: z.object({ name: z.string().min(1) }),
});

export const createTableSchema = z.object({
  body: z.object({
    number: z.number().int().positive(),
    seating: z.number().int().positive(),
    floorId: fkId,
    posX: z.number().optional(),
    posY: z.number().optional(),
  }),
});

export const updateTableSchema = z.object({
  params: z.object({ id: fkId }),
  body: z.object({
    number: z.number().int().positive().optional(),
    seating: z.number().int().positive().optional(),
    posX: z.number().optional(),
    posY: z.number().optional(),
  }),
});

export const moveOrderSchema = z.object({
  params: z.object({ id: fkId }),
  body: z.object({ newTableId: fkId }),
});

export const idSchema = z.object({
  params: z.object({ id: fkId }),
});
