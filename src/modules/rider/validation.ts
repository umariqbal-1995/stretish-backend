import { z } from 'zod';

const fkId = z.string().min(1);

export const createRiderSchema = z.object({
  body: z.object({
    name: z.string().min(1),
    phone: z.string().min(1),
  }),
});

export const updateRiderSchema = z.object({
  params: z.object({ id: fkId }),
  body: z.object({
    name: z.string().min(1).optional(),
    phone: z.string().min(1).optional(),
  }),
});

export const idSchema = z.object({
  params: z.object({ id: fkId }),
});
