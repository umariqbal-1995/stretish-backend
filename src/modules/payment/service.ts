import { PaymentType } from '@prisma/client';
import prisma from '../../config/prisma';
import { NotFoundError, AppError } from '../../utils/errors';

export async function getPaymentsByOrder(orderId: string) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) throw new NotFoundError('Order');
  return prisma.payment.findMany({ where: { orderId }, orderBy: { createdAt: 'asc' } });
}

export async function addPayments(
  orderId: string,
  payments: Array<{ type: PaymentType; amount: number }>
) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { payments: true },
  });
  if (!order) throw new NotFoundError('Order');

  if (order.isComplimentary) {
    throw new AppError('Complimentary orders do not require payment', 400);
  }

  const existingTotal = order.payments.reduce((sum, p) => sum + p.amount, 0);
  const newTotal = payments.reduce((sum, p) => sum + p.amount, 0);
  const grandTotal = existingTotal + newTotal;

  if (Math.abs(grandTotal - order.total) > 0.01) {
    throw new AppError(
      `Payment total (${grandTotal}) must equal order total (${order.total})`,
      400
    );
  }

  return prisma.$transaction(
    payments.map((p) => prisma.payment.create({ data: { orderId, ...p } }))
  );
}

export async function deletePaymentsForOrder(orderId: string) {
  return prisma.payment.deleteMany({ where: { orderId } });
}
