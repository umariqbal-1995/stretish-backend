import prisma from '../../config/prisma';
import { NotFoundError, AppError } from '../../utils/errors';

export async function getAllFloors() {
  return prisma.floor.findMany({ include: { tables: true }, orderBy: { name: 'asc' } });
}

export async function createFloor(name: string) {
  return prisma.floor.create({ data: { name } });
}

export async function updateFloor(id: string, name: string) {
  const floor = await prisma.floor.findUnique({ where: { id } });
  if (!floor) throw new NotFoundError('Floor');
  return prisma.floor.update({ where: { id }, data: { name } });
}

export async function deleteFloor(id: string) {
  const floor = await prisma.floor.findUnique({ where: { id } });
  if (!floor) throw new NotFoundError('Floor');
  return prisma.floor.delete({ where: { id } });
}

export async function getAllTables() {
  return prisma.table.findMany({ include: { floor: true }, orderBy: { number: 'asc' } });
}

export async function getTableById(id: string) {
  const table = await prisma.table.findUnique({ where: { id }, include: { floor: true } });
  if (!table) throw new NotFoundError('Table');
  return table;
}

export async function createTable(data: {
  number: number;
  seating: number;
  floorId: string;
  posX?: number;
  posY?: number;
}) {
  const floor = await prisma.floor.findUnique({ where: { id: data.floorId } });
  if (!floor) throw new NotFoundError('Floor');
  return prisma.table.create({ data, include: { floor: true } });
}

export async function updateTable(
  id: string,
  data: { number?: number; seating?: number; posX?: number; posY?: number }
) {
  await getTableById(id);
  return prisma.table.update({ where: { id }, data, include: { floor: true } });
}

export async function deleteTable(id: string) {
  await getTableById(id);
  return prisma.table.delete({ where: { id } });
}

export async function moveOrderToTable(orderId: string, newTableId: string) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) throw new NotFoundError('Order');
  if (order.type !== 'DINE_IN') throw new AppError('Only dine-in orders can be moved', 400);

  const newTable = await prisma.table.findUnique({ where: { id: newTableId } });
  if (!newTable) throw new NotFoundError('Table');
  if (newTable.isOccupied && newTable.id !== order.tableId) {
    throw new AppError('Target table is already occupied', 400);
  }

  return prisma.$transaction(async (tx) => {
    if (order.tableId) {
      await tx.table.update({ where: { id: order.tableId }, data: { isOccupied: false } });
    }
    await tx.table.update({ where: { id: newTableId }, data: { isOccupied: true } });
    return tx.order.update({
      where: { id: orderId },
      data: { tableId: newTableId },
      include: { table: true },
    });
  });
}
