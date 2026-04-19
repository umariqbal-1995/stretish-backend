import { Order, Payment, Expense } from '@prisma/client';
import prisma from '../../config/prisma';

type OrderWithPayments = Order & { payments: Payment[] };

function dayRange(date: string) {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  const end = new Date(date);
  end.setHours(23, 59, 59, 999);
  return { start, end };
}

function monthRange(year: number, month: number) {
  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 0, 23, 59, 59, 999);
  return { start, end };
}

export async function getDailySales(date: string) {
  const { start, end } = dayRange(date);

  const orders = await prisma.order.findMany({
    where: {
      createdAt: { gte: start, lte: end },
      status: { in: ['COMPLETED', 'CONFIRMED', 'PREPARING'] },
      isComplimentary: false,
    },
    include: { payments: true },
  });

  const revenue = orders.reduce((sum: number, o: OrderWithPayments) => sum + o.total, 0);
  const orderCount = orders.length;
  const allPayments = orders.flatMap((o: OrderWithPayments) => o.payments);
  const cashRevenue = allPayments.filter((p: Payment) => p.type === 'CASH').reduce((s: number, p: Payment) => s + p.amount, 0);
  const bankRevenue = allPayments.filter((p: Payment) => p.type === 'BANK').reduce((s: number, p: Payment) => s + p.amount, 0);

  return { date, revenue, orderCount, cashRevenue, bankRevenue };
}

export async function getMonthlySales(year: number, month: number) {
  const { start, end } = monthRange(year, month);

  const orders = await prisma.order.findMany({
    where: {
      createdAt: { gte: start, lte: end },
      status: { in: ['COMPLETED', 'CONFIRMED', 'PREPARING'] },
      isComplimentary: false,
    },
    include: { payments: true },
  });

  const revenue = orders.reduce((sum: number, o: OrderWithPayments) => sum + o.total, 0);
  const orderCount = orders.length;
  const deliveryCharges = orders.reduce((sum: number, o: OrderWithPayments) => sum + o.deliveryCharges, 0);

  const byDay: Record<string, { revenue: number; count: number }> = {};
  for (const order of orders) {
    const day = order.createdAt.toISOString().split('T')[0];
    if (!byDay[day]) byDay[day] = { revenue: 0, count: 0 };
    byDay[day].revenue += order.total;
    byDay[day].count += 1;
  }

  return { year, month, revenue, orderCount, deliveryCharges, breakdown: byDay };
}

export async function getDailyExpenses(date: string) {
  const { start, end } = dayRange(date);
  const expenses = await prisma.expense.findMany({
    where: { createdAt: { gte: start, lte: end } },
  });
  const total = expenses.reduce((s: number, e: Expense) => s + e.amount, 0);
  return { date, total, count: expenses.length, expenses };
}

export async function getMonthlyExpenses(year: number, month: number) {
  const { start, end } = monthRange(year, month);
  const expenses = await prisma.expense.findMany({
    where: { createdAt: { gte: start, lte: end } },
    orderBy: { createdAt: 'desc' },
  });
  const total = expenses.reduce((s: number, e: Expense) => s + e.amount, 0);
  return { year, month, total, count: expenses.length, expenses };
}

export async function getCancelledOrders(
  period: 'daily' | 'monthly',
  date?: string,
  year?: number,
  month?: number
) {
  let start: Date, end: Date;

  if (period === 'daily' && date) {
    const range = dayRange(date);
    start = range.start; end = range.end;
  } else if (period === 'monthly' && year && month) {
    const range = monthRange(year, month);
    start = range.start; end = range.end;
  } else {
    throw new Error('Invalid period parameters');
  }

  const cancelled = await prisma.order.findMany({
    where: { status: 'CANCELLED', createdAt: { gte: start, lte: end } },
    include: {
      items: { include: { menuItem: true } },
      takenBy: { select: { id: true, name: true } },
    },
  });

  return { count: cancelled.length, orders: cancelled };
}

export async function getDeliveryChargesSummary(startDate: string, endDate: string) {
  const orders = await prisma.order.findMany({
    where: {
      type: 'DELIVERY',
      status: { in: ['COMPLETED', 'CONFIRMED', 'PREPARING'] },
      createdAt: { gte: new Date(startDate), lte: new Date(endDate) },
    },
    select: { id: true, orderNumber: true, deliveryCharges: true, createdAt: true },
  });

  const totalDeliveryCharges = orders.reduce((s: number, o: { deliveryCharges: number }) => s + o.deliveryCharges, 0);
  return { totalDeliveryCharges, orderCount: orders.length, orders };
}

export async function getDashboardSummary() {
  const today = new Date().toISOString().split('T')[0];
  const [dailySales, dailyExpenses, pendingOrders, activeOrders] = await Promise.all([
    getDailySales(today),
    getDailyExpenses(today),
    prisma.order.count({ where: { status: 'PENDING' } }),
    prisma.order.count({ where: { status: { in: ['CONFIRMED', 'PREPARING'] } } }),
  ]);

  return {
    today,
    dailySales,
    dailyExpenses,
    pendingOrders,
    activeOrders,
    netProfit: dailySales.revenue - dailyExpenses.total,
  };
}
