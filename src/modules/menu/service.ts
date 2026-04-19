import prisma from '../../config/prisma';
import { NotFoundError } from '../../utils/errors';

export async function getAllCategories() {
  return prisma.category.findMany({
    include: { items: { where: { isAvailable: true } } },
    orderBy: { name: 'asc' },
  });
}

export async function getCategoryById(id: string) {
  const cat = await prisma.category.findUnique({
    where: { id },
    include: { items: true },
  });
  if (!cat) throw new NotFoundError('Category');
  return cat;
}

export async function createCategory(name: string) {
  return prisma.category.create({ data: { name } });
}

export async function updateCategory(id: string, name: string) {
  await getCategoryById(id);
  return prisma.category.update({ where: { id }, data: { name } });
}

export async function deleteCategory(id: string) {
  await getCategoryById(id);
  return prisma.category.delete({ where: { id } });
}

export async function getAllMenuItems() {
  return prisma.menuItem.findMany({
    include: { category: true },
    orderBy: { name: 'asc' },
  });
}

export async function getMenuItemById(id: string) {
  const item = await prisma.menuItem.findUnique({
    where: { id },
    include: { category: true, recipe: { include: { items: { include: { inventoryItem: true } } } } },
  });
  if (!item) throw new NotFoundError('Menu item');
  return item;
}

export async function createMenuItem(data: {
  name: string;
  price: number;
  categoryId: string;
  isAvailable?: boolean;
}) {
  const category = await prisma.category.findUnique({ where: { id: data.categoryId } });
  if (!category) throw new NotFoundError('Category');
  return prisma.menuItem.create({ data, include: { category: true } });
}

export async function updateMenuItem(
  id: string,
  data: { name?: string; price?: number; categoryId?: string; isAvailable?: boolean }
) {
  await getMenuItemById(id);
  if (data.categoryId) {
    const cat = await prisma.category.findUnique({ where: { id: data.categoryId } });
    if (!cat) throw new NotFoundError('Category');
  }
  return prisma.menuItem.update({ where: { id }, data, include: { category: true } });
}

export async function deleteMenuItem(id: string) {
  await getMenuItemById(id);
  return prisma.menuItem.delete({ where: { id } });
}
