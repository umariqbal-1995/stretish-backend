import { z } from 'zod';
import { PaymentType } from '@prisma/client';

const fkId = z.string().min(1);

export const addPaymentsSchema = z.object({
  params: z.object({ orderId: fkId }),
  body: z.object({
    payments: z.array(
      z.object({
        type: z.nativeEnum(PaymentType),
        amount: z.number().positive(),
      })
    ).min(1),
  }),
});

export const orderIdSchema = z.object({
  params: z.object({ orderId: fkId }),
});
