import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';
import bcrypt from 'bcryptjs';
import 'dotenv/config';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('\n🍔 Seeding Stretish — Pakistani Fast Food Restaurant\n');

  // ─── USERS ────────────────────────────────────────────────────────────────
  const [adminPwd, managerPwd, cashierPwd, waiterPwd] = await Promise.all([
    bcrypt.hash('admin123', 12),
    bcrypt.hash('manager123', 12),
    bcrypt.hash('cashier123', 12),
    bcrypt.hash('waiter123', 12),
  ]);

  await prisma.user.upsert({
    where: { phone: '0300-1111001' },
    update: {},
    create: { name: 'Asif Raza (Admin)', phone: '0300-1111001', password: adminPwd, role: 'SYSTEM_ADMIN' },
  });

  const manager = await prisma.user.upsert({
    where: { phone: '0300-1111002' },
    update: {},
    create: { name: 'Kamran Malik', phone: '0300-1111002', password: managerPwd, role: 'MANAGER' },
  });

  const cashier = await prisma.user.upsert({
    where: { phone: '0300-1111003' },
    update: {},
    create: { name: 'Sana Mirza', phone: '0300-1111003', password: cashierPwd, role: 'CASHIER' },
  });

  const waiter1 = await prisma.user.upsert({
    where: { phone: '0300-1111004' },
    update: {},
    create: { name: 'Bilal Ahmed', phone: '0300-1111004', password: waiterPwd, role: 'WAITER' },
  });

  await prisma.user.upsert({
    where: { phone: '0300-1111005' },
    update: {},
    create: { name: 'Hamza Khan', phone: '0300-1111005', password: waiterPwd, role: 'WAITER' },
  });

  console.log('✅ Users seeded');

  // ─── RIDERS ───────────────────────────────────────────────────────────────
  const rider1 = await prisma.rider.upsert({
    where: { id: 'rider-001' },
    update: {},
    create: { id: 'rider-001', name: 'Usman Delivery', phone: '0311-2233001' },
  });

  await prisma.rider.upsert({
    where: { id: 'rider-002' },
    update: {},
    create: { id: 'rider-002', name: 'Faisal Rider', phone: '0311-2233002' },
  });

  await prisma.rider.upsert({
    where: { id: 'rider-003' },
    update: {},
    create: { id: 'rider-003', name: 'Zubair Express', phone: '0311-2233003' },
  });

  console.log('✅ Riders seeded');

  // ─── FLOORS & TABLES ─────────────────────────────────────────────────────
  const groundFloor = await prisma.floor.upsert({
    where: { id: 'floor-ground' },
    update: {},
    create: { id: 'floor-ground', name: 'Ground Floor' },
  });

  const firstFloor = await prisma.floor.upsert({
    where: { id: 'floor-first' },
    update: {},
    create: { id: 'floor-first', name: 'First Floor' },
  });

  const groundTables = [
    { id: 'tbl-g01', number: 1, seating: 2, posX: 1, posY: 1 },
    { id: 'tbl-g02', number: 2, seating: 4, posX: 2, posY: 1 },
    { id: 'tbl-g03', number: 3, seating: 4, posX: 3, posY: 1 },
    { id: 'tbl-g04', number: 4, seating: 6, posX: 1, posY: 2 },
    { id: 'tbl-g05', number: 5, seating: 6, posX: 2, posY: 2 },
    { id: 'tbl-g06', number: 6, seating: 4, posX: 3, posY: 2 },
  ];

  const firstTables = [
    { id: 'tbl-f01', number: 7, seating: 4, posX: 1, posY: 1 },
    { id: 'tbl-f02', number: 8, seating: 4, posX: 2, posY: 1 },
    { id: 'tbl-f03', number: 9, seating: 8, posX: 1, posY: 2 },
    { id: 'tbl-f04', number: 10, seating: 8, posX: 2, posY: 2 },
  ];

  for (const t of groundTables) {
    await prisma.table.upsert({
      where: { id: t.id },
      update: {},
      create: { ...t, floorId: groundFloor.id },
    });
  }
  for (const t of firstTables) {
    await prisma.table.upsert({
      where: { id: t.id },
      update: {},
      create: { ...t, floorId: firstFloor.id },
    });
  }

  console.log('✅ Floors & tables seeded');

  // ─── CATEGORIES ───────────────────────────────────────────────────────────
  const cats = {
    burgers:   await prisma.category.upsert({ where: { id: 'cat-burgers' },   update: {}, create: { id: 'cat-burgers',   name: 'Burgers' } }),
    deals:     await prisma.category.upsert({ where: { id: 'cat-deals' },     update: {}, create: { id: 'cat-deals',     name: 'Family Deals' } }),
    wraps:     await prisma.category.upsert({ where: { id: 'cat-wraps' },     update: {}, create: { id: 'cat-wraps',     name: 'Wraps & Rolls' } }),
    biryani:   await prisma.category.upsert({ where: { id: 'cat-biryani' },   update: {}, create: { id: 'cat-biryani',   name: 'Biryani & Rice' } }),
    sides:     await prisma.category.upsert({ where: { id: 'cat-sides' },     update: {}, create: { id: 'cat-sides',     name: 'Sides & Snacks' } }),
    drinks:    await prisma.category.upsert({ where: { id: 'cat-drinks' },    update: {}, create: { id: 'cat-drinks',    name: 'Cold Drinks' } }),
    shakes:    await prisma.category.upsert({ where: { id: 'cat-shakes' },    update: {}, create: { id: 'cat-shakes',    name: 'Shakes & Desserts' } }),
    desi:      await prisma.category.upsert({ where: { id: 'cat-desi' },      update: {}, create: { id: 'cat-desi',      name: 'Desi Specials' } }),
  };

  console.log('✅ Categories seeded');

  // ─── MENU ITEMS ───────────────────────────────────────────────────────────
  const menuItems = [
    // Burgers
    { id: 'item-zinger',       name: 'Zinger Burger',           price: 480,  categoryId: cats.burgers.id },
    { id: 'item-crispy',       name: 'Crispy Chicken Burger',   price: 420,  categoryId: cats.burgers.id },
    { id: 'item-double',       name: 'Double Patty Burger',     price: 620,  categoryId: cats.burgers.id },
    { id: 'item-beef-smash',   name: 'Beef Smash Burger',       price: 580,  categoryId: cats.burgers.id },
    { id: 'item-tower',        name: 'Tower Burger',            price: 750,  categoryId: cats.burgers.id },
    // Family Deals
    { id: 'item-deal-a',       name: 'Deal A (2 Zinger + 2 Drinks + Fries)', price: 1100, categoryId: cats.deals.id },
    { id: 'item-deal-b',       name: 'Deal B (4 Crispy + 4 Drinks + 2 Fries)', price: 1980, categoryId: cats.deals.id },
    { id: 'item-deal-c',       name: 'Family Deal (6 pc + 2 Rice + 4 Drinks)', price: 2800, categoryId: cats.deals.id },
    // Wraps
    { id: 'item-zinger-wrap',  name: 'Zinger Wrap',             price: 350,  categoryId: cats.wraps.id },
    { id: 'item-beef-wrap',    name: 'Beef Seekh Wrap',         price: 380,  categoryId: cats.wraps.id },
    { id: 'item-tikka-wrap',   name: 'Chicken Tikka Roll',      price: 320,  categoryId: cats.wraps.id },
    // Biryani & Rice
    { id: 'item-chicken-bry',  name: 'Chicken Biryani (Full)', price: 650,  categoryId: cats.biryani.id },
    { id: 'item-chicken-bry-h',name: 'Chicken Biryani (Half)', price: 350,  categoryId: cats.biryani.id },
    { id: 'item-beef-bry',     name: 'Beef Biryani (Full)',     price: 750,  categoryId: cats.biryani.id },
    { id: 'item-fried-rice',   name: 'Fried Rice',              price: 380,  categoryId: cats.biryani.id },
    // Sides
    { id: 'item-fries-reg',    name: 'Regular Fries',           price: 200,  categoryId: cats.sides.id },
    { id: 'item-fries-lrg',    name: 'Large Fries',             price: 280,  categoryId: cats.sides.id },
    { id: 'item-coleslaw',     name: 'Coleslaw',                price: 120,  categoryId: cats.sides.id },
    { id: 'item-garlic-bread', name: 'Garlic Bread (4 pcs)',    price: 180,  categoryId: cats.sides.id },
    { id: 'item-nuggets',      name: 'Chicken Nuggets (6 pc)',  price: 300,  categoryId: cats.sides.id },
    // Cold Drinks
    { id: 'item-pepsi',        name: 'Pepsi (330ml)',           price: 100,  categoryId: cats.drinks.id },
    { id: 'item-7up',          name: '7Up (330ml)',             price: 100,  categoryId: cats.drinks.id },
    { id: 'item-dew',          name: 'Mountain Dew (330ml)',    price: 100,  categoryId: cats.drinks.id },
    { id: 'item-water',        name: 'Mineral Water (500ml)',   price: 60,   categoryId: cats.drinks.id },
    { id: 'item-lassi',        name: 'Sweet Lassi (Large)',     price: 180,  categoryId: cats.drinks.id },
    // Shakes & Desserts
    { id: 'item-choc-shake',   name: 'Chocolate Shake',         price: 280,  categoryId: cats.shakes.id },
    { id: 'item-straw-shake',  name: 'Strawberry Shake',        price: 280,  categoryId: cats.shakes.id },
    { id: 'item-oreo-shake',   name: 'Oreo Shake',              price: 320,  categoryId: cats.shakes.id },
    { id: 'item-softy',        name: 'Soft Ice Cream',          price: 100,  categoryId: cats.shakes.id },
    // Desi Specials
    { id: 'item-karahi',       name: 'Chicken Karahi (Half kg)', price: 850, categoryId: cats.desi.id },
    { id: 'item-handi',        name: 'Chicken Handi',           price: 750,  categoryId: cats.desi.id },
    { id: 'item-nihari',       name: 'Beef Nihari',             price: 450,  categoryId: cats.desi.id },
    { id: 'item-naan',         name: 'Roghni Naan',             price: 60,   categoryId: cats.desi.id },
    { id: 'item-paratha',      name: 'Lachha Paratha',          price: 50,   categoryId: cats.desi.id },
  ];

  for (const item of menuItems) {
    await prisma.menuItem.upsert({
      where: { id: item.id },
      update: {},
      create: item,
    });
  }

  console.log('✅ Menu items seeded');

  // ─── INVENTORY ITEMS ──────────────────────────────────────────────────────
  const inv = {
    chickenBreast:  await prisma.inventoryItem.upsert({ where: { id: 'inv-chicken-breast' },  update: {}, create: { id: 'inv-chicken-breast',  name: 'Chicken Breast',      quantity: 50,   unit: 'kg' } }),
    chickenLeg:     await prisma.inventoryItem.upsert({ where: { id: 'inv-chicken-leg' },     update: {}, create: { id: 'inv-chicken-leg',     name: 'Chicken Leg Pieces',  quantity: 80,   unit: 'kg' } }),
    beefMince:      await prisma.inventoryItem.upsert({ where: { id: 'inv-beef-mince' },      update: {}, create: { id: 'inv-beef-mince',      name: 'Beef Mince',          quantity: 30,   unit: 'kg' } }),
    beefBone:       await prisma.inventoryItem.upsert({ where: { id: 'inv-beef-bone' },       update: {}, create: { id: 'inv-beef-bone',       name: 'Beef (Bone-in)',      quantity: 20,   unit: 'kg' } }),
    burgerBun:      await prisma.inventoryItem.upsert({ where: { id: 'inv-bun' },             update: {}, create: { id: 'inv-bun',             name: 'Burger Bun',          quantity: 500,  unit: 'pcs' } }),
    wrapRoti:       await prisma.inventoryItem.upsert({ where: { id: 'inv-wrap-roti' },       update: {}, create: { id: 'inv-wrap-roti',       name: 'Wrap Roti',           quantity: 300,  unit: 'pcs' } }),
    naan:           await prisma.inventoryItem.upsert({ where: { id: 'inv-naan' },            update: {}, create: { id: 'inv-naan',            name: 'Naan',                quantity: 200,  unit: 'pcs' } }),
    rice:           await prisma.inventoryItem.upsert({ where: { id: 'inv-rice' },            update: {}, create: { id: 'inv-rice',            name: 'Basmati Rice',        quantity: 100,  unit: 'kg' } }),
    oil:            await prisma.inventoryItem.upsert({ where: { id: 'inv-oil' },             update: {}, create: { id: 'inv-oil',             name: 'Cooking Oil',         quantity: 50,   unit: 'liter' } }),
    potato:         await prisma.inventoryItem.upsert({ where: { id: 'inv-potato' },          update: {}, create: { id: 'inv-potato',          name: 'Potatoes',            quantity: 60,   unit: 'kg' } }),
    milk:           await prisma.inventoryItem.upsert({ where: { id: 'inv-milk' },            update: {}, create: { id: 'inv-milk',            name: 'Milk',                quantity: 40,   unit: 'liter' } }),
    iceCream:       await prisma.inventoryItem.upsert({ where: { id: 'inv-ice-cream' },       update: {}, create: { id: 'inv-ice-cream',       name: 'Ice Cream Mix',       quantity: 20,   unit: 'liter' } }),
    pepsiCan:       await prisma.inventoryItem.upsert({ where: { id: 'inv-pepsi' },           update: {}, create: { id: 'inv-pepsi',           name: 'Pepsi Can 330ml',     quantity: 200,  unit: 'pcs' } }),
    sevenUpCan:     await prisma.inventoryItem.upsert({ where: { id: 'inv-7up' },             update: {}, create: { id: 'inv-7up',             name: '7Up Can 330ml',       quantity: 150,  unit: 'pcs' } }),
    dewCan:         await prisma.inventoryItem.upsert({ where: { id: 'inv-dew' },             update: {}, create: { id: 'inv-dew',             name: 'Mountain Dew 330ml',  quantity: 150,  unit: 'pcs' } }),
    waterBottle:    await prisma.inventoryItem.upsert({ where: { id: 'inv-water' },           update: {}, create: { id: 'inv-water',           name: 'Mineral Water 500ml', quantity: 200,  unit: 'pcs' } }),
    spices:         await prisma.inventoryItem.upsert({ where: { id: 'inv-spices' },          update: {}, create: { id: 'inv-spices',          name: 'Spice Mix',           quantity: 10,   unit: 'kg' } }),
    tomato:         await prisma.inventoryItem.upsert({ where: { id: 'inv-tomato' },          update: {}, create: { id: 'inv-tomato',          name: 'Tomatoes',            quantity: 20,   unit: 'kg' } }),
    onion:          await prisma.inventoryItem.upsert({ where: { id: 'inv-onion' },           update: {}, create: { id: 'inv-onion',           name: 'Onions',              quantity: 25,   unit: 'kg' } }),
    yogurt:         await prisma.inventoryItem.upsert({ where: { id: 'inv-yogurt' },          update: {}, create: { id: 'inv-yogurt',          name: 'Yogurt (Dahi)',       quantity: 15,   unit: 'kg' } }),
    lettuce:        await prisma.inventoryItem.upsert({ where: { id: 'inv-lettuce' },         update: {}, create: { id: 'inv-lettuce',         name: 'Lettuce',             quantity: 10,   unit: 'kg' } }),
    cheese:         await prisma.inventoryItem.upsert({ where: { id: 'inv-cheese' },          update: {}, create: { id: 'inv-cheese',          name: 'Cheese Slice',        quantity: 300,  unit: 'pcs' } }),
    sauce:          await prisma.inventoryItem.upsert({ where: { id: 'inv-sauce' },           update: {}, create: { id: 'inv-sauce',           name: 'Zinger Sauce',        quantity: 10,   unit: 'liter' } }),
    strawberry:     await prisma.inventoryItem.upsert({ where: { id: 'inv-straw' },           update: {}, create: { id: 'inv-straw',           name: 'Strawberry Syrup',    quantity: 5,    unit: 'liter' } }),
    chocolate:      await prisma.inventoryItem.upsert({ where: { id: 'inv-choc' },            update: {}, create: { id: 'inv-choc',            name: 'Chocolate Syrup',     quantity: 5,    unit: 'liter' } }),
    oreo:           await prisma.inventoryItem.upsert({ where: { id: 'inv-oreo' },            update: {}, create: { id: 'inv-oreo',            name: 'Oreo Biscuits',       quantity: 50,   unit: 'pcs' } }),
    garlicBread:    await prisma.inventoryItem.upsert({ where: { id: 'inv-garlic-bread' },    update: {}, create: { id: 'inv-garlic-bread',    name: 'Garlic Bread Loaf',   quantity: 30,   unit: 'pcs' } }),
    nuggetChicken:  await prisma.inventoryItem.upsert({ where: { id: 'inv-nugget-chicken' },  update: {}, create: { id: 'inv-nugget-chicken',  name: 'Chicken Nuggets',     quantity: 100,  unit: 'pcs' } }),
    coleslaw:       await prisma.inventoryItem.upsert({ where: { id: 'inv-coleslaw' },        update: {}, create: { id: 'inv-coleslaw',        name: 'Coleslaw Mix',        quantity: 20,   unit: 'kg' } }),
  };

  console.log('✅ Inventory seeded');

  // ─── RECIPES ──────────────────────────────────────────────────────────────
  const recipeMap: Array<{ menuItemId: string; ingredients: Array<{ invId: string; qty: number }> }> = [
    {
      menuItemId: 'item-zinger',
      ingredients: [
        { invId: inv.chickenBreast.id, qty: 0.18 },
        { invId: inv.burgerBun.id,     qty: 1 },
        { invId: inv.lettuce.id,       qty: 0.03 },
        { invId: inv.sauce.id,         qty: 0.02 },
        { invId: inv.oil.id,           qty: 0.05 },
        { invId: inv.spices.id,        qty: 0.01 },
      ],
    },
    {
      menuItemId: 'item-crispy',
      ingredients: [
        { invId: inv.chickenBreast.id, qty: 0.15 },
        { invId: inv.burgerBun.id,     qty: 1 },
        { invId: inv.lettuce.id,       qty: 0.03 },
        { invId: inv.sauce.id,         qty: 0.015 },
        { invId: inv.oil.id,           qty: 0.05 },
      ],
    },
    {
      menuItemId: 'item-double',
      ingredients: [
        { invId: inv.chickenBreast.id, qty: 0.3 },
        { invId: inv.burgerBun.id,     qty: 1 },
        { invId: inv.lettuce.id,       qty: 0.04 },
        { invId: inv.cheese.id,        qty: 2 },
        { invId: inv.sauce.id,         qty: 0.03 },
        { invId: inv.oil.id,           qty: 0.08 },
      ],
    },
    {
      menuItemId: 'item-beef-smash',
      ingredients: [
        { invId: inv.beefMince.id, qty: 0.2 },
        { invId: inv.burgerBun.id, qty: 1 },
        { invId: inv.cheese.id,    qty: 2 },
        { invId: inv.onion.id,     qty: 0.05 },
        { invId: inv.sauce.id,     qty: 0.02 },
        { invId: inv.oil.id,       qty: 0.03 },
      ],
    },
    {
      menuItemId: 'item-tower',
      ingredients: [
        { invId: inv.chickenBreast.id, qty: 0.35 },
        { invId: inv.burgerBun.id,     qty: 1 },
        { invId: inv.cheese.id,        qty: 3 },
        { invId: inv.lettuce.id,       qty: 0.05 },
        { invId: inv.sauce.id,         qty: 0.04 },
        { invId: inv.oil.id,           qty: 0.1 },
        { invId: inv.spices.id,        qty: 0.015 },
      ],
    },
    {
      menuItemId: 'item-zinger-wrap',
      ingredients: [
        { invId: inv.chickenBreast.id, qty: 0.15 },
        { invId: inv.wrapRoti.id,      qty: 1 },
        { invId: inv.lettuce.id,       qty: 0.03 },
        { invId: inv.sauce.id,         qty: 0.02 },
        { invId: inv.oil.id,           qty: 0.04 },
      ],
    },
    {
      menuItemId: 'item-beef-wrap',
      ingredients: [
        { invId: inv.beefMince.id, qty: 0.15 },
        { invId: inv.wrapRoti.id,  qty: 1 },
        { invId: inv.onion.id,     qty: 0.04 },
        { invId: inv.tomato.id,    qty: 0.04 },
        { invId: inv.spices.id,    qty: 0.01 },
      ],
    },
    {
      menuItemId: 'item-tikka-wrap',
      ingredients: [
        { invId: inv.chickenBreast.id, qty: 0.13 },
        { invId: inv.wrapRoti.id,      qty: 1 },
        { invId: inv.yogurt.id,        qty: 0.04 },
        { invId: inv.spices.id,        qty: 0.01 },
        { invId: inv.onion.id,         qty: 0.03 },
      ],
    },
    {
      menuItemId: 'item-chicken-bry',
      ingredients: [
        { invId: inv.chickenLeg.id, qty: 0.5 },
        { invId: inv.rice.id,       qty: 0.4 },
        { invId: inv.oil.id,        qty: 0.08 },
        { invId: inv.onion.id,      qty: 0.1 },
        { invId: inv.tomato.id,     qty: 0.08 },
        { invId: inv.spices.id,     qty: 0.02 },
        { invId: inv.yogurt.id,     qty: 0.05 },
      ],
    },
    {
      menuItemId: 'item-chicken-bry-h',
      ingredients: [
        { invId: inv.chickenLeg.id, qty: 0.25 },
        { invId: inv.rice.id,       qty: 0.2 },
        { invId: inv.oil.id,        qty: 0.04 },
        { invId: inv.onion.id,      qty: 0.05 },
        { invId: inv.tomato.id,     qty: 0.04 },
        { invId: inv.spices.id,     qty: 0.01 },
        { invId: inv.yogurt.id,     qty: 0.025 },
      ],
    },
    {
      menuItemId: 'item-beef-bry',
      ingredients: [
        { invId: inv.beefBone.id, qty: 0.5 },
        { invId: inv.rice.id,     qty: 0.4 },
        { invId: inv.oil.id,      qty: 0.08 },
        { invId: inv.onion.id,    qty: 0.1 },
        { invId: inv.tomato.id,   qty: 0.08 },
        { invId: inv.spices.id,   qty: 0.025 },
      ],
    },
    {
      menuItemId: 'item-fried-rice',
      ingredients: [
        { invId: inv.rice.id,          qty: 0.3 },
        { invId: inv.chickenBreast.id, qty: 0.1 },
        { invId: inv.oil.id,           qty: 0.06 },
        { invId: inv.spices.id,        qty: 0.01 },
      ],
    },
    {
      menuItemId: 'item-fries-reg',
      ingredients: [
        { invId: inv.potato.id, qty: 0.2 },
        { invId: inv.oil.id,    qty: 0.1 },
        { invId: inv.spices.id, qty: 0.005 },
      ],
    },
    {
      menuItemId: 'item-fries-lrg',
      ingredients: [
        { invId: inv.potato.id, qty: 0.3 },
        { invId: inv.oil.id,    qty: 0.15 },
        { invId: inv.spices.id, qty: 0.007 },
      ],
    },
    {
      menuItemId: 'item-coleslaw',
      ingredients: [
        { invId: inv.coleslaw.id, qty: 0.1 },
        { invId: inv.yogurt.id,   qty: 0.03 },
      ],
    },
    {
      menuItemId: 'item-garlic-bread',
      ingredients: [
        { invId: inv.garlicBread.id, qty: 1 },
        { invId: inv.oil.id,         qty: 0.02 },
      ],
    },
    {
      menuItemId: 'item-nuggets',
      ingredients: [
        { invId: inv.nuggetChicken.id, qty: 6 },
        { invId: inv.oil.id,           qty: 0.1 },
      ],
    },
    {
      menuItemId: 'item-pepsi',
      ingredients: [{ invId: inv.pepsiCan.id, qty: 1 }],
    },
    {
      menuItemId: 'item-7up',
      ingredients: [{ invId: inv.sevenUpCan.id, qty: 1 }],
    },
    {
      menuItemId: 'item-dew',
      ingredients: [{ invId: inv.dewCan.id, qty: 1 }],
    },
    {
      menuItemId: 'item-water',
      ingredients: [{ invId: inv.waterBottle.id, qty: 1 }],
    },
    {
      menuItemId: 'item-lassi',
      ingredients: [
        { invId: inv.yogurt.id, qty: 0.3 },
        { invId: inv.milk.id,   qty: 0.2 },
      ],
    },
    {
      menuItemId: 'item-choc-shake',
      ingredients: [
        { invId: inv.milk.id,      qty: 0.3 },
        { invId: inv.iceCream.id,  qty: 0.1 },
        { invId: inv.chocolate.id, qty: 0.03 },
      ],
    },
    {
      menuItemId: 'item-straw-shake',
      ingredients: [
        { invId: inv.milk.id,      qty: 0.3 },
        { invId: inv.iceCream.id,  qty: 0.1 },
        { invId: inv.strawberry.id,qty: 0.03 },
      ],
    },
    {
      menuItemId: 'item-oreo-shake',
      ingredients: [
        { invId: inv.milk.id,     qty: 0.3 },
        { invId: inv.iceCream.id, qty: 0.1 },
        { invId: inv.oreo.id,     qty: 3 },
      ],
    },
    {
      menuItemId: 'item-softy',
      ingredients: [
        { invId: inv.iceCream.id, qty: 0.1 },
      ],
    },
    {
      menuItemId: 'item-karahi',
      ingredients: [
        { invId: inv.chickenLeg.id, qty: 0.5 },
        { invId: inv.tomato.id,     qty: 0.2 },
        { invId: inv.oil.id,        qty: 0.08 },
        { invId: inv.onion.id,      qty: 0.1 },
        { invId: inv.spices.id,     qty: 0.03 },
        { invId: inv.yogurt.id,     qty: 0.1 },
      ],
    },
    {
      menuItemId: 'item-handi',
      ingredients: [
        { invId: inv.chickenBreast.id, qty: 0.4 },
        { invId: inv.yogurt.id,        qty: 0.12 },
        { invId: inv.onion.id,         qty: 0.08 },
        { invId: inv.tomato.id,        qty: 0.1 },
        { invId: inv.spices.id,        qty: 0.025 },
        { invId: inv.oil.id,           qty: 0.06 },
      ],
    },
    {
      menuItemId: 'item-nihari',
      ingredients: [
        { invId: inv.beefBone.id, qty: 0.4 },
        { invId: inv.spices.id,   qty: 0.03 },
        { invId: inv.oil.id,      qty: 0.05 },
        { invId: inv.onion.id,    qty: 0.06 },
      ],
    },
    {
      menuItemId: 'item-naan',
      ingredients: [
        { invId: inv.naan.id, qty: 1 },
      ],
    },
    {
      menuItemId: 'item-paratha',
      ingredients: [
        { invId: inv.naan.id, qty: 1 },
        { invId: inv.oil.id,  qty: 0.02 },
      ],
    },
  ];

  for (const r of recipeMap) {
    const existing = await prisma.recipe.findUnique({ where: { menuItemId: r.menuItemId } });
    if (!existing) {
      await prisma.recipe.create({
        data: {
          menuItemId: r.menuItemId,
          items: {
            create: r.ingredients.map((i) => ({
              inventoryItemId: i.invId,
              quantity: i.qty,
            })),
          },
        },
      });
    }
  }

  console.log('✅ Recipes seeded');

  // ─── EXPENSES (past 7 days) ───────────────────────────────────────────────
  const expenseTemplates = [
    { title: 'Chicken Purchase', amount: 12000 },
    { title: 'Oil & Spices', amount: 3500 },
    { title: 'Vegetables & Dairy', amount: 4200 },
    { title: 'Staff Advance', amount: 5000 },
    { title: 'Gas Bill', amount: 1800 },
    { title: 'Cold Drink Stock', amount: 6000 },
    { title: 'Cleaning Supplies', amount: 900 },
  ];

  for (let dayOffset = 6; dayOffset >= 0; dayOffset--) {
    const date = new Date();
    date.setDate(date.getDate() - dayOffset);
    const pick = expenseTemplates[dayOffset % expenseTemplates.length];
    await prisma.expense.create({
      data: {
        title: pick.title,
        amount: pick.amount + Math.floor(Math.random() * 500),
        description: `Daily expense — ${date.toDateString()}`,
        createdAt: date,
      },
    });
  }

  console.log('✅ Expenses seeded');

  // ─── SAMPLE ORDERS ────────────────────────────────────────────────────────
  // We need auto-increment orderNumber — handled by service; for seed we do manually
  async function getNextOrderNumber() {
    const last = await prisma.order.findFirst({ orderBy: { orderNumber: 'desc' } });
    return (last?.orderNumber ?? 0) + 1;
  }

  // Order 1: Completed DINE_IN
  const order1Num = await getNextOrderNumber();
  const order1 = await prisma.order.create({
    data: {
      orderNumber: order1Num,
      type: 'DINE_IN',
      status: 'COMPLETED',
      customerName: 'Ahmed Family',
      tableId: 'tbl-g02',
      waiterId: waiter1.id,
      takenById: cashier.id,
      subtotal: 1560,
      discount: 0,
      tax: 0,
      serviceCharge: 0,
      deliveryCharges: 0,
      total: 1560,
      items: {
        create: [
          { menuItemId: 'item-zinger',    quantity: 2, price: 480 },
          { menuItemId: 'item-fries-reg', quantity: 2, price: 200 },
          { menuItemId: 'item-pepsi',     quantity: 2, price: 100 },
          { menuItemId: 'item-choc-shake',quantity: 1, price: 280 },
        ],
      },
      payments: {
        create: [{ type: 'CASH', amount: 1560 }],
      },
    },
  });

  // Order 2: Completed DELIVERY
  const order2Num = await getNextOrderNumber();
  await prisma.order.create({
    data: {
      orderNumber: order2Num,
      type: 'DELIVERY',
      status: 'COMPLETED',
      customerName: 'Iqra Bibi',
      customerPhone: '0312-9988776',
      riderId: rider1.id,
      takenById: cashier.id,
      subtotal: 1080,
      discount: 100,
      tax: 0,
      serviceCharge: 0,
      deliveryCharges: 150,
      total: 1130,
      items: {
        create: [
          { menuItemId: 'item-chicken-bry-h', quantity: 2, price: 350 },
          { menuItemId: 'item-naan',           quantity: 4, price: 60 },
          { menuItemId: 'item-7up',            quantity: 2, price: 100 },
        ],
      },
      payments: {
        create: [
          { type: 'CASH', amount: 630 },
          { type: 'BANK', amount: 500 },
        ],
      },
    },
  });

  // Order 3: PREPARING DINE_IN (table occupied)
  const order3Num = await getNextOrderNumber();
  await prisma.order.create({
    data: {
      orderNumber: order3Num,
      type: 'DINE_IN',
      status: 'PREPARING',
      customerName: 'Saad & Friends',
      tableId: 'tbl-g04',
      waiterId: waiter1.id,
      takenById: cashier.id,
      subtotal: 2250,
      discount: 250,
      tax: 0,
      serviceCharge: 0,
      deliveryCharges: 0,
      total: 2000,
      items: {
        create: [
          { menuItemId: 'item-karahi',    quantity: 1, price: 850 },
          { menuItemId: 'item-handi',     quantity: 1, price: 750 },
          { menuItemId: 'item-naan',      quantity: 6, price: 60 },
          { menuItemId: 'item-lassi',     quantity: 2, price: 180 },
        ],
      },
    },
  });
  await prisma.table.update({ where: { id: 'tbl-g04' }, data: { isOccupied: true } });

  // Order 4: PENDING TAKEAWAY
  const order4Num = await getNextOrderNumber();
  await prisma.order.create({
    data: {
      orderNumber: order4Num,
      type: 'TAKEAWAY',
      status: 'PENDING',
      customerName: 'Zara Naz',
      customerPhone: '0333-1122334',
      takenById: cashier.id,
      subtotal: 860,
      discount: 0,
      tax: 0,
      serviceCharge: 0,
      deliveryCharges: 0,
      total: 860,
      items: {
        create: [
          { menuItemId: 'item-beef-bry',  quantity: 1, price: 750 },
          { menuItemId: 'item-water',     quantity: 2, price: 60 },
        ],
      },
    },
  });

  // Order 5: Complimentary (staff meal)
  const order5Num = await getNextOrderNumber();
  await prisma.order.create({
    data: {
      orderNumber: order5Num,
      type: 'DINE_IN',
      status: 'COMPLETED',
      customerName: 'Staff Meal',
      tableId: 'tbl-f01',
      waiterId: waiter1.id,
      takenById: manager.id,
      isComplimentary: true,
      subtotal: 930,
      discount: 0,
      tax: 0,
      serviceCharge: 0,
      deliveryCharges: 0,
      total: 0,
      instructions: 'Staff complimentary lunch',
      items: {
        create: [
          { menuItemId: 'item-beef-bry',   quantity: 1, price: 750 },
          { menuItemId: 'item-lassi',      quantity: 1, price: 180 },
        ],
      },
    },
  });

  // Order 6: CANCELLED
  const order6Num = await getNextOrderNumber();
  await prisma.order.create({
    data: {
      orderNumber: order6Num,
      type: 'DELIVERY',
      status: 'CANCELLED',
      customerName: 'Unknown Customer',
      customerPhone: '0300-0000000',
      riderId: rider1.id,
      takenById: cashier.id,
      subtotal: 480,
      discount: 0,
      tax: 0,
      serviceCharge: 0,
      deliveryCharges: 150,
      total: 630,
      instructions: 'Customer cancelled order',
      items: {
        create: [
          { menuItemId: 'item-zinger', quantity: 1, price: 480 },
        ],
      },
    },
  });

  console.log('✅ Sample orders seeded');

  console.log('\n═══════════════════════════════════════════');
  console.log('  🍔 Stretish DB Seeded Successfully!');
  console.log('═══════════════════════════════════════════');
  console.log('  SYSTEM_ADMIN : 0300-1111001 / admin123');
  console.log('  MANAGER      : 0300-1111002 / manager123');
  console.log('  CASHIER      : 0300-1111003 / cashier123');
  console.log('  WAITER       : 0300-1111004 / waiter123');
  console.log('  Manager PIN  : 1234');
  console.log('═══════════════════════════════════════════\n');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
