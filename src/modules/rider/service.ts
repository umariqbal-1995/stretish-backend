import prisma from '../../config/prisma';
import { NotFoundError } from '../../utils/errors';

export async function getAllRiders() {
  return prisma.rider.findMany({ orderBy: { name: 'asc' } });
}

export async function getRiderById(id: string) {
  const rider = await prisma.rider.findUnique({ where: { id } });
  if (!rider) throw new NotFoundError('Rider');
  return rider;
}

export async function createRider(data: { name: string; phone: string }) {
  return prisma.rider.create({ data });
}

export async function updateRider(id: string, data: { name?: string; phone?: string }) {
  await getRiderById(id);
  return prisma.rider.update({ where: { id }, data });
}

export async function deleteRider(id: string) {
  await getRiderById(id);
  return prisma.rider.delete({ where: { id } });
}
