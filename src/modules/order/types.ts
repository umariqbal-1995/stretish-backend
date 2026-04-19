import { OrderType, OrderStatus, PaymentType } from '@prisma/client';

export interface CreateOrderItemInput {
  menuItemId: string;
  quantity: number;
  instructions?: string;
}

export interface CreateOrderInput {
  type: OrderType;
  customerName?: string;
  customerPhone?: string;
  instructions?: string;
  tableId?: string;
  waiterId?: string;
  riderId?: string;
  isComplimentary?: boolean;
  discount?: number;
  tax?: number;
  serviceCharge?: number;
  deliveryCharges?: number;
  items: CreateOrderItemInput[];
  payments?: Array<{ type: PaymentType; amount: number }>;
}

export interface UpdateOrderInput {
  customerName?: string;
  customerPhone?: string;
  instructions?: string;
  waiterId?: string;
  riderId?: string;
  discount?: number;
  tax?: number;
  serviceCharge?: number;
  deliveryCharges?: number;
  items?: CreateOrderItemInput[];
}

export interface ChangeStatusInput {
  status: OrderStatus;
}
