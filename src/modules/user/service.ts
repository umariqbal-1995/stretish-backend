import bcrypt from 'bcryptjs';
import { Role } from '@prisma/client';
import prisma from '../../config/prisma';
import { NotFoundError, ConflictError } from '../../utils/errors';

export async function getAllUsers() {
  return prisma.user.findMany({
    select: { id: true, name: true, phone: true, role: true, isActive: true, createdAt: true },
    orderBy: { createdAt: 'desc' },
  });
}

export async function getUserById(id: string) {
  const user = await prisma.user.findUnique({
    where: { id },
    select: { id: true, name: true, phone: true, role: true, isActive: true, createdAt: true },
  });
  if (!user) throw new NotFoundError('User');
  return user;
}

export async function createUser(data: {
  name: string;
  phone?: string;
  password: string;
  role: Role;
}) {
  if (data.phone) {
    const existing = await prisma.user.findUnique({ where: { phone: data.phone } });
    if (existing) throw new ConflictError('Phone number already in use');
  }

  const hashed = await bcrypt.hash(data.password, 12);
  return prisma.user.create({
    data: { ...data, password: hashed },
    select: { id: true, name: true, phone: true, role: true, isActive: true, createdAt: true },
  });
}

export async function updateUser(
  id: string,
  data: { name?: string; phone?: string; password?: string; role?: Role; isActive?: boolean }
) {
  await getUserById(id);

  if (data.phone) {
    const existing = await prisma.user.findFirst({
      where: { phone: data.phone, NOT: { id } },
    });
    if (existing) throw new ConflictError('Phone number already in use');
  }

  const updateData: Record<string, unknown> = { ...data };
  if (data.password) {
    updateData.password = await bcrypt.hash(data.password, 12);
  }

  return prisma.user.update({
    where: { id },
    data: updateData,
    select: { id: true, name: true, phone: true, role: true, isActive: true, updatedAt: true },
  });
}

export async function deleteUser(id: string) {
  await getUserById(id);
  return prisma.user.update({
    where: { id },
    data: { isActive: false },
    select: { id: true, name: true, isActive: true },
  });
}
