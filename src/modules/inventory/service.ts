import prisma from '../../config/prisma';
import { NotFoundError } from '../../utils/errors';
import { logger } from '../../utils/logger';

export async function getAllInventoryItems() {
  return prisma.inventoryItem.findMany({ orderBy: { name: 'asc' } });
}

export async function getInventoryItemById(id: string) {
  const item = await prisma.inventoryItem.findUnique({ where: { id } });
  if (!item) throw new NotFoundError('Inventory item');
  return item;
}

export async function createInventoryItem(data: {
  name: string;
  quantity: number;
  unit: string;
}) {
  return prisma.inventoryItem.create({ data });
}

export async function updateInventoryItem(
  id: string,
  data: { name?: string; quantity?: number; unit?: string }
) {
  await getInventoryItemById(id);
  return prisma.inventoryItem.update({ where: { id }, data });
}

export async function deleteInventoryItem(id: string) {
  await getInventoryItemById(id);
  return prisma.inventoryItem.delete({ where: { id } });
}

export async function adjustStock(id: string, adjustment: number, reason?: string) {
  const item = await getInventoryItemById(id);
  const newQty = item.quantity + adjustment;

  if (newQty < 0) {
    logger.warn(`Inventory item "${item.name}" going negative: ${item.quantity} + ${adjustment} = ${newQty}`, { reason });
  }

  return prisma.inventoryItem.update({
    where: { id },
    data: { quantity: newQty },
  });
}

export async function deductInventoryForOrder(
  orderItems: Array<{ menuItemId: string; quantity: number }>,
  tx: Parameters<Parameters<typeof prisma.$transaction>[0]>[0]
): Promise<void> {
  for (const orderItem of orderItems) {
    const recipe = await tx.recipe.findUnique({
      where: { menuItemId: orderItem.menuItemId },
      include: { items: true },
    });

    if (!recipe) continue;

    for (const recipeItem of recipe.items) {
      const deductQty = recipeItem.quantity * orderItem.quantity;

      const current = await tx.inventoryItem.findUnique({
        where: { id: recipeItem.inventoryItemId },
      });

      if (!current) continue;

      const newQty = current.quantity - deductQty;
      if (newQty < 0) {
        logger.warn(
          `Inventory "${current.name}" going negative: ${current.quantity} - ${deductQty} = ${newQty}`
        );
      }

      await tx.inventoryItem.update({
        where: { id: recipeItem.inventoryItemId },
        data: { quantity: newQty },
      });
    }
  }
}

export async function restoreInventoryForOrder(
  orderItems: Array<{ menuItemId: string; quantity: number }>,
  tx: Parameters<Parameters<typeof prisma.$transaction>[0]>[0]
): Promise<void> {
  for (const orderItem of orderItems) {
    const recipe = await tx.recipe.findUnique({
      where: { menuItemId: orderItem.menuItemId },
      include: { items: true },
    });

    if (!recipe) continue;

    for (const recipeItem of recipe.items) {
      const restoreQty = recipeItem.quantity * orderItem.quantity;
      await tx.inventoryItem.update({
        where: { id: recipeItem.inventoryItemId },
        data: { quantity: { increment: restoreQty } },
      });
    }
  }
}
