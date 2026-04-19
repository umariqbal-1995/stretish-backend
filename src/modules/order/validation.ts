import { z } from 'zod';
import { OrderType, OrderStatus, PaymentType } from '@prisma/client';

const fkId = z.string().min(1);

const orderItemSchema = z.object({
  menuItemId: fkId,
  quantity: z.number().int().positive(),
  instructions: z.string().optional(),
});

export const createOrderSchema = z.object({
  body: z.object({
    type: z.nativeEnum(OrderType),
    customerName: z.string().optional(),
    customerPhone: z.string().optional(),
    instructions: z.string().optional(),
    tableId: fkId.optional(),
    waiterId: fkId.optional(),
    riderId: fkId.optional(),
    isComplimentary: z.boolean().optional(),
    discount: z.number().min(0).optional(),
    tax: z.number().min(0).optional(),
    serviceCharge: z.number().min(0).optional(),
    deliveryCharges: z.number().min(0).optional(),
    items: z.array(orderItemSchema).min(1),
    payments: z.array(
      z.object({ type: z.nativeEnum(PaymentType), amount: z.number().positive() })
    ).optional(),
  }).superRefine((data, ctx) => {
    if (data.type === 'DINE_IN' && !data.tableId) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'tableId required for DINE_IN', path: ['tableId'] });
    }
    if (data.type === 'DELIVERY' && !data.riderId) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'riderId required for DELIVERY', path: ['riderId'] });
    }
  }),
});

export const updateOrderSchema = z.object({
  params: z.object({ id: fkId }),
  body: z.object({
    customerName: z.string().optional(),
    customerPhone: z.string().optional(),
    instructions: z.string().optional(),
    waiterId: fkId.optional(),
    riderId: fkId.optional(),
    discount: z.number().min(0).optional(),
    tax: z.number().min(0).optional(),
    serviceCharge: z.number().min(0).optional(),
    deliveryCharges: z.number().min(0).optional(),
    items: z.array(orderItemSchema).min(1).optional(),
  }),
});

export const changeStatusSchema = z.object({
  params: z.object({ id: fkId }),
  body: z.object({ status: z.nativeEnum(OrderStatus) }),
});

export const markComplimentarySchema = z.object({
  params: z.object({ id: fkId }),
});

export const listOrdersSchema = z.object({
  query: z.object({
    status: z.nativeEnum(OrderStatus).optional(),
    type: z.nativeEnum(OrderType).optional(),
    tableId: fkId.optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    page: z.string().optional(),
    limit: z.string().optional(),
  }),
});

export const idSchema = z.object({
  params: z.object({ id: fkId }),
});
