import prisma from '../../config/prisma';
import { NotFoundError, ConflictError } from '../../utils/errors';

type RecipeItemInput = { inventoryItemId: string; quantity: number };

export async function getRecipeByMenuItemId(menuItemId: string) {
  const recipe = await prisma.recipe.findUnique({
    where: { menuItemId },
    include: { items: { include: { inventoryItem: true } }, menuItem: true },
  });
  if (!recipe) throw new NotFoundError('Recipe');
  return recipe;
}

export async function createRecipe(menuItemId: string, items: RecipeItemInput[]) {
  const menuItem = await prisma.menuItem.findUnique({ where: { id: menuItemId } });
  if (!menuItem) throw new NotFoundError('Menu item');

  const existing = await prisma.recipe.findUnique({ where: { menuItemId } });
  if (existing) throw new ConflictError('Recipe already exists for this menu item');

  return prisma.recipe.create({
    data: {
      menuItemId,
      items: { create: items },
    },
    include: { items: { include: { inventoryItem: true } }, menuItem: true },
  });
}

export async function updateRecipe(menuItemId: string, items: RecipeItemInput[]) {
  const recipe = await prisma.recipe.findUnique({ where: { menuItemId } });
  if (!recipe) throw new NotFoundError('Recipe');

  return prisma.$transaction(async (tx) => {
    await tx.recipeItem.deleteMany({ where: { recipeId: recipe.id } });
    return tx.recipe.update({
      where: { id: recipe.id },
      data: { items: { create: items } },
      include: { items: { include: { inventoryItem: true } }, menuItem: true },
    });
  });
}

export async function deleteRecipe(menuItemId: string) {
  const recipe = await prisma.recipe.findUnique({ where: { menuItemId } });
  if (!recipe) throw new NotFoundError('Recipe');
  await prisma.recipeItem.deleteMany({ where: { recipeId: recipe.id } });
  return prisma.recipe.delete({ where: { id: recipe.id } });
}
