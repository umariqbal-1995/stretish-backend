import { z } from 'zod';

export const loginSchema = z.object({
  body: z.object({
    phone: z.string().min(1),
    password: z.string().min(1),
  }),
});

export const verifyPinSchema = z.object({
  body: z.object({
    pin: z.string().min(1),
  }),
});
