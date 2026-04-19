import { OrderStatus, OrderType, PaymentType, Prisma } from '@prisma/client';
import prisma from '../../config/prisma';
import { AppError, ForbiddenError, NotFoundError } from '../../utils/errors';
import { deductInventoryForOrder, restoreInventoryForOrder } from '../inventory/service';
import { logger } from '../../utils/logger';
import type { CreateOrderInput, UpdateOrderInput } from './types';

const ORDER_INCLUDE = {
  items: { include: { menuItem: true } },
  payments: true,
  table: true,
  waiter: { select: { id: true, name: true } },
  rider: true,
  takenBy: { select: { id: true, name: true } },
} satisfies Prisma.OrderInclude;

async function getNextOrderNumber(tx: Prisma.TransactionClient): Promise<number> {
  const last = await tx.order.findFirst({ orderBy: { orderNumber: 'desc' } });
  return (last?.orderNumber ?? 0) + 1;
}

function calculateTotal(
  subtotal: number,
  discount: number,
  tax: number,
  serviceCharge: number,
  deliveryCharges: number,
  isComplimentary: boolean
): number {
  if (isComplimentary) return 0;
  return subtotal - discount + tax + serviceCharge + deliveryCharges;
}

async function resolveItemPrices(
  items: Array<{ menuItemId: string; quantity: number; instructions?: string }>,
  tx: Prisma.TransactionClient
) {
  const resolved = [];
  for (const item of items) {
    const menuItem = await tx.menuItem.findUnique({ where: { id: item.menuItemId } });
    if (!menuItem) throw new NotFoundError(`Menu item ${item.menuItemId}`);
    if (!menuItem.isAvailable) throw new AppError(`Menu item "${menuItem.name}" is not available`, 400);
    resolved.push({
      menuItemId: item.menuItemId,
      quantity: item.quantity,
      price: menuItem.price,
      instructions: item.instructions,
    });
  }
  return resolved;
}

export async function listOrders(filters: {
  status?: string;
  type?: string;
  tableId?: string;
  startDate?: string;
  endDate?: string;
  page?: string;
  limit?: string;
}) {
  const page = parseInt(filters.page ?? '1', 10);
  const limit = parseInt(filters.limit ?? '20', 10);
  const skip = (page - 1) * limit;

  const where: Prisma.OrderWhereInput = {
    ...(filters.status && { status: filters.status as OrderStatus }),
    ...(filters.type && { type: filters.type as OrderType }),
    ...(filters.tableId && { tableId: filters.tableId }),
    ...(filters.startDate || filters.endDate
      ? {
          createdAt: {
            ...(filters.startDate ? { gte: new Date(filters.startDate) } : {}),
            ...(filters.endDate ? { lte: new Date(filters.endDate) } : {}),
          },
        }
      : {}),
  };

  const [orders, total] = await prisma.$transaction([
    prisma.order.findMany({
      where,
      include: ORDER_INCLUDE,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.order.count({ where }),
  ]);

  return { orders, total, page, limit, pages: Math.ceil(total / limit) };
}

export async function getOrderById(id: string) {
  const order = await prisma.order.findUnique({ where: { id }, include: ORDER_INCLUDE });
  if (!order) throw new NotFoundError('Order');
  return order;
}

export async function createOrder(input: CreateOrderInput, takenById: string) {
  return prisma.$transaction(async (tx) => {
    const orderNumber = await getNextOrderNumber(tx);
    const resolvedItems = await resolveItemPrices(input.items, tx);

    const subtotal = resolvedItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const discount = input.discount ?? 0;
    const tax = input.tax ?? 0;
    const serviceCharge = input.serviceCharge ?? 0;
    const deliveryCharges = input.deliveryCharges ?? 0;
    const isComplimentary = input.isComplimentary ?? false;
    const total = calculateTotal(subtotal, discount, tax, serviceCharge, deliveryCharges, isComplimentary);

    if (input.type === 'DINE_IN' && input.tableId) {
      const table = await tx.table.findUnique({ where: { id: input.tableId } });
      if (!table) throw new NotFoundError('Table');
      if (table.isOccupied) throw new AppError('Table is already occupied', 400);
    }

    const order = await tx.order.create({
      data: {
        orderNumber,
        type: input.type,
        status: 'PENDING',
        customerName: input.customerName,
        customerPhone: input.customerPhone,
        instructions: input.instructions,
        tableId: input.tableId,
        waiterId: input.waiterId,
        riderId: input.riderId,
        takenById,
        isComplimentary,
        subtotal,
        discount,
        tax,
        serviceCharge,
        deliveryCharges,
        total,
        items: {
          create: resolvedItems,
        },
      },
      include: ORDER_INCLUDE,
    });

    if (input.type === 'DINE_IN' && input.tableId) {
      await tx.table.update({ where: { id: input.tableId }, data: { isOccupied: true } });
    }

    if (input.payments && !isComplimentary) {
      const paymentSum = input.payments.reduce((s, p) => s + p.amount, 0);
      if (Math.abs(paymentSum - total) > 0.01) {
        throw new AppError(`Payment total (${paymentSum}) must equal order total (${total})`, 400);
      }
      await tx.payment.createMany({ data: input.payments.map((p) => ({ ...p, orderId: order.id })) });
    }

    return order;
  });
}

export async function updateOrder(id: string, input: UpdateOrderInput, requestorRole: string) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id }, include: { items: true } });
    if (!order) throw new NotFoundError('Order');

    if (['COMPLETED', 'CANCELLED'].includes(order.status)) {
      throw new AppError('Cannot edit a completed or cancelled order', 400);
    }

    if (input.discount !== undefined && requestorRole === 'CASHIER') {
      throw new ForbiddenError('CASHIER cannot apply discounts. Manager PIN required.');
    }

    let resolvedItems = order.items.map((i) => ({ menuItemId: i.menuItemId, quantity: i.quantity }));

    if (input.items) {
      const shouldDeduct = ['CONFIRMED', 'PREPARING'].includes(order.status);

      if (shouldDeduct) {
        await restoreInventoryForOrder(resolvedItems, tx);
      }

      const newResolvedItems = await resolveItemPrices(input.items, tx);

      await tx.orderItem.deleteMany({ where: { orderId: id } });
      await tx.orderItem.createMany({ data: newResolvedItems.map((i) => ({ ...i, orderId: id })) });

      resolvedItems = newResolvedItems.map((i) => ({ menuItemId: i.menuItemId, quantity: i.quantity }));

      if (shouldDeduct) {
        await deductInventoryForOrder(resolvedItems, tx);
      }

      const newSubtotal = newResolvedItems.reduce((s, i) => s + i.price * i.quantity, 0);
      const discount = input.discount ?? order.discount;
      const tax = input.tax ?? order.tax;
      const serviceCharge = input.serviceCharge ?? order.serviceCharge;
      const deliveryCharges = input.deliveryCharges ?? order.deliveryCharges;
      const total = calculateTotal(newSubtotal, discount, tax, serviceCharge, deliveryCharges, order.isComplimentary);

      return tx.order.update({
        where: { id },
        data: {
          customerName: input.customerName,
          customerPhone: input.customerPhone,
          instructions: input.instructions,
          waiterId: input.waiterId,
          riderId: input.riderId,
          subtotal: newSubtotal,
          discount,
          tax,
          serviceCharge,
          deliveryCharges,
          total,
        },
        include: ORDER_INCLUDE,
      });
    }

    const discount = input.discount ?? order.discount;
    const tax = input.tax ?? order.tax;
    const serviceCharge = input.serviceCharge ?? order.serviceCharge;
    const deliveryCharges = input.deliveryCharges ?? order.deliveryCharges;
    const total = calculateTotal(order.subtotal, discount, tax, serviceCharge, deliveryCharges, order.isComplimentary);

    return tx.order.update({
      where: { id },
      data: {
        customerName: input.customerName,
        customerPhone: input.customerPhone,
        instructions: input.instructions,
        waiterId: input.waiterId,
        riderId: input.riderId,
        discount,
        tax,
        serviceCharge,
        deliveryCharges,
        total,
      },
      include: ORDER_INCLUDE,
    });
  });
}

export async function changeOrderStatus(id: string, newStatus: string) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id }, include: { items: true } });
    if (!order) throw new NotFoundError('Order');

    const validTransitions: Record<OrderStatus, OrderStatus[]> = {
      PENDING: ['CONFIRMED', 'CANCELLED'],
      CONFIRMED: ['PREPARING', 'CANCELLED'],
      PREPARING: ['COMPLETED', 'CANCELLED'],
      COMPLETED: [],
      CANCELLED: [],
    };

    if (!validTransitions[order.status].includes(newStatus as OrderStatus)) {
      throw new AppError(
        `Cannot transition from ${order.status} to ${newStatus}`,
        400
      );
    }

    const orderItems = order.items.map((i) => ({ menuItemId: i.menuItemId, quantity: i.quantity }));

    if (newStatus === 'CONFIRMED') {
      await deductInventoryForOrder(orderItems, tx);
    }

    if (newStatus === 'CANCELLED') {
      if (['CONFIRMED', 'PREPARING'].includes(order.status)) {
        await restoreInventoryForOrder(orderItems, tx);
      }
      if (order.tableId) {
        await tx.table.update({ where: { id: order.tableId }, data: { isOccupied: false } });
      }
      logger.info(`Order ${order.orderNumber} cancelled`);
    }

    if (newStatus === 'COMPLETED' && order.tableId) {
      await tx.table.update({ where: { id: order.tableId }, data: { isOccupied: false } });
    }

    return tx.order.update({
      where: { id },
      data: { status: newStatus as OrderStatus },
      include: ORDER_INCLUDE,
    });
  });
}

export async function markAsComplimentary(id: string, requestorRole: string) {
  if (requestorRole === 'CASHIER') {
    throw new ForbiddenError('CASHIER cannot mark order as complimentary. Manager PIN required.');
  }

  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id } });
    if (!order) throw new NotFoundError('Order');
    if (['COMPLETED', 'CANCELLED'].includes(order.status)) {
      throw new AppError('Cannot modify completed or cancelled order', 400);
    }

    return tx.order.update({
      where: { id },
      data: { isComplimentary: true, total: 0 },
      include: ORDER_INCLUDE,
    });
  });
}

export async function cancelOrder(id: string) {
  return changeOrderStatus(id, 'CANCELLED');
}
