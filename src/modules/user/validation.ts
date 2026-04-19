import { z } from 'zod';
import { Role } from '@prisma/client';

const fkId = z.string().min(1);

export const createUserSchema = z.object({
  body: z.object({
    name: z.string().min(1),
    phone: z.string().optional(),
    password: z.string().min(6),
    role: z.nativeEnum(Role),
  }),
});

export const updateUserSchema = z.object({
  params: z.object({ id: fkId }),
  body: z.object({
    name: z.string().min(1).optional(),
    phone: z.string().optional(),
    password: z.string().min(6).optional(),
    role: z.nativeEnum(Role).optional(),
    isActive: z.boolean().optional(),
  }),
});

export const userIdSchema = z.object({
  params: z.object({ id: fkId }),
});
