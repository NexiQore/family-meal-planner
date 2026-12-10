import { prisma } from '../utils/prisma';
import { hashPassword } from '../utils/password';

type Scenario = 'basis' | 'a' | 'b' | 'c' | 'd';
type Ingredient = { name: string; amount: number; unit: string };
type Instruction = { step: number; instruction: string; time_minutes: number; start_minute: number };
type RecipeSeed = {
  title: string;
  description: string;
  servings: number;
  tags: string[];
  ingredients: Ingredient[];
  instructions: Instruction[];
};
type ItemSeed = { name: string; category: string; amount: number; unit: string; note?: string };
type PantrySeed = { name: string; amount?: number; unit?: string };

const scenarios: Scenario[] = ['basis', 'a', 'b', 'c', 'd'];
const ingredient = (name: string, amount: number, unit: string): Ingredient => ({ name, amount, unit });
const step = (number: number, instruction: string, time: number, start: number): Instruction => ({
  step: number,
  instruction,
  time_minutes: time,
  start_minute: start,
});

function recipe(title: string, servings: number, tags: string[], instructions: Instruction[], ingredients: Ingredient[], note?: string): RecipeSeed {
  return {
    title,
    description: note ? `Festliches Gericht: ${title}. ${note}` : `Festliches Gericht: ${title}.`,
    servings,
    tags,
    instructions,
    ingredients,
  };
}

const commonPantry: PantrySeed[] = [
  { name: 'Butter', amount: 250, unit: 'g' },
  { name: 'Mehl', amount: 1, unit: 'kg' },
  { name: 'Zucker', amount: 500, unit: 'g' },
  { name: 'Salz', amount: 1, unit: 'Packung' },
  { name: 'Kartoffeln', amount: 2, unit: 'kg' },
  { name: 'Zwiebeln', amount: 1, unit: 'kg' },
];

function christmasMenu(scenario: Scenario): { start: string; serve: string; countdown: boolean; recipes: RecipeSeed[] } {
  if (scenario === 'c') return {
    start: '17:30', serve: '19:00', countdown: false,
    recipes: [
      recipe('Zwiebelsuppe', 6, ['gang:vorspeise', 'vegan'], [step(1, 'Zwiebeln schneiden und rösten', 25, 0), step(2, 'Suppe köcheln lassen', 30, 25)], [ingredient('Zwiebeln', 1, 'kg')]),
      recipe('Kartoffelgratin', 6, ['gang:hauptgang'], [step(1, 'Kartoffeln schichten', 20, 10), step(2, 'Gratin backen', 60, 30)], [ingredient('Kartoffeln', 2, 'kg'), ingredient('Sahne', 400, 'ml')]),
      recipe('Bratapfel', 6, ['gang:dessert'], [step(1, 'Äpfel füllen und backen', 35, 45)], [ingredient('Äpfel', 6, 'Stück')]),
    ],
  };

  if (scenario === 'd') return {
    start: '18:15', serve: '19:00', countdown: true,
    recipes: [
      recipe('Entenbrust aus der Pfanne mit Rotkohl und Klößen aus dem Beutel', 6, ['gang:hauptgang', 'ente'], [
        step(1, 'Rotkohl erhitzen', 35, 0),
        step(2, 'Klöße garen', 20, 10),
        step(3, 'Ente in der Pfanne braten', 25, 20),
      ], [ingredient('Entenbrust', 6, 'Stück'), ingredient('Rotkohl', 1, 'Glas'), ingredient('Kartoffelklöße', 2, 'Beutel')]),
      recipe('Bratapfel Mikrowellen-Express', 6, ['gang:dessert'], [step(1, 'Bratapfel in der Mikrowelle garen', 5, 40)], [ingredient('Äpfel', 6, 'Stück')]),
    ],
  };

  const servings = scenario === 'a' ? 8 : 6;
  const soup = recipe('Kürbissuppe', servings, ['gang:vorspeise', 'vegan'], [
    step(1, 'Kürbis und Zwiebeln schneiden', 30, 0), step(2, 'Suppe kochen und pürieren', 40, 30),
  ], [ingredient('Kürbis', 1.5, 'kg'), ingredient('Zwiebeln', 2, 'Stück')]);
  const prawns = recipe('Garnelen in Knoblauchbutter', 6, ['gang:vorspeise', 'fisch'], scenario === 'b' ? [
    step(1, 'Butter', 30, 180), step(2, 'Braten', 25, 210),
  ] : [
    step(1, 'Knoblauchbutter vorbereiten', 15, 180), step(2, 'Garnelen braten', 12, 213),
  ], [ingredient('Garnelen', 600, 'g'), ingredient('Butter', 100, 'g')]);
  const duck = scenario === 'b'
    ? recipe('Entenbrust aus der Pfanne mit Rotkohl und Kartoffelklößen', 6, ['gang:hauptgang', 'ente', 'ofen defekt'], [
      step(1, 'Rotkohl im Topf schmoren', 90, 30), step(2, 'Würzen', 25, 110), step(3, 'Braten', 25, 175), step(4, 'Klöße', 30, 190),
    ], [ingredient('Entenbrust', 6, 'Stück'), ingredient('Rotkohl', 1, 'Kopf'), ingredient('Kartoffelklöße', 2, 'Pakete')], 'Ofen defekt – alles auf Herd und Pfanne. Kundendienst Ofen: 27.12.')
    : recipe('Entenbrust mit Rotkohl und Kartoffelklößen', servings, ['gang:hauptgang', 'ente'], [
      step(1, 'Rotkohl ansetzen', 90, 30), step(2, 'Entenbrust vorbereiten', 25, 110), step(3, 'Entenbrust braten und ruhen lassen', 55, 155), step(4, 'Kartoffelklöße garen', 30, 190),
    ], [ingredient('Entenbrust', servings, 'Stück'), ingredient('Rotkohl', 1, 'Kopf'), ingredient('Kartoffelklöße', 2, 'Pakete')]);
  const apple = scenario === 'b'
    ? recipe('Bratapfel aus dem Topf mit Vanilleeis', 6, ['gang:dessert', 'ofen defekt'], [
      step(1, 'Äpfel', 20, 170), step(2, 'Apfel im Topf', 40, 190),
    ], [ingredient('Äpfel', 6, 'Stück'), ingredient('Vanilleeis', 1, 'Packung')], 'Ofen defekt – gart im Topf mit Deckel auf dem Herd.')
    : recipe('Bratapfel mit Vanilleeis', servings, ['gang:dessert'], [
      step(1, 'Äpfel füllen', 20, 170), step(2, 'Bratäpfel backen', 40, 190),
    ], [ingredient('Äpfel', servings, 'Stück'), ingredient('Vanilleeis', 1, 'Packung')]);

  return { start: '15:00', serve: '19:00', countdown: false, recipes: [scenario === 'basis' || scenario === 'b' ? prawns : soup, duck, apple] };
}

function shoppingItems(scenario: Scenario): ItemSeed[] {
  if (scenario === 'basis') return [
    { name: 'Garnelen', category: 'Fleisch', amount: 600, unit: 'g' }, { name: 'Entenbrust', category: 'Fleisch', amount: 6, unit: 'Stück' },
    { name: 'Rotkohl', category: 'Gemüse', amount: 1, unit: 'Kopf' }, { name: 'Kartoffelklöße', category: 'Trocken', amount: 2, unit: 'Pakete' },
    { name: 'Äpfel', category: 'Dessert', amount: 6, unit: 'Stück' }, { name: 'Vanilleeis', category: 'Dessert', amount: 1, unit: 'Packung' },
  ];
  if (scenario === 'b') return [
    { name: 'Garnelen', category: 'Fleisch', amount: 600, unit: 'g' },
    { name: 'Vanilleeis', category: 'Dessert', amount: 1, unit: 'Packung' },
  ];
  if (scenario === 'a') return [
    { name: 'Kürbis', category: 'Gemüse', amount: 1.5, unit: 'kg' }, { name: 'Rotkohl', category: 'Gemüse', amount: 1, unit: 'Kopf' }, { name: 'Zwiebeln', category: 'Gemüse', amount: 4, unit: 'Stück' },
    { name: 'Entenbrust', category: 'Fleisch', amount: 8, unit: 'Stück' }, { name: 'Sahne', category: 'Milch', amount: 400, unit: 'ml' }, { name: 'Butter', category: 'Milch', amount: 250, unit: 'g' },
    { name: 'Kartoffelklöße', category: 'Trocken', amount: 2, unit: 'Pakete' }, { name: 'Gewürze', category: 'Trocken', amount: 1, unit: 'Set' },
    { name: 'Äpfel', category: 'Dessert', amount: 8, unit: 'Stück' }, { name: 'Vanilleeis', category: 'Dessert', amount: 1, unit: 'Packung' },
  ];
  if (scenario === 'c') return [{ name: 'Sahne', category: 'Milch', amount: 400, unit: 'ml', note: 'Tankstelle' }];
  return [
    { name: 'Entenbrust', category: 'Fleisch', amount: 6, unit: 'Stück' }, { name: 'Rotkohl', category: 'Gemüse', amount: 1, unit: 'Glas' },
    { name: 'Kartoffelklöße', category: 'Trocken', amount: 2, unit: 'Beutel' }, { name: 'Äpfel', category: 'Dessert', amount: 6, unit: 'Stück' },
  ];
}

function pantryItems(scenario: Scenario): PantrySeed[] {
  if (scenario !== 'c') return commonPantry;
  return [
    { name: 'Kartoffeln', amount: 3, unit: 'kg' }, { name: 'Zwiebeln', amount: 2, unit: 'kg' }, { name: 'Eier', amount: 10, unit: 'Stück' },
    { name: 'Bergkäse', amount: 400, unit: 'g' }, { name: 'Äpfel', amount: 1.5, unit: 'kg' }, { name: 'Butter', amount: 250, unit: 'g' },
    { name: 'Mehl', amount: 1, unit: 'kg' }, { name: 'Salz', amount: 1, unit: 'Packung' },
  ];
}

const wishesBySlug: Record<string, string[]> = {
  anna: ['Etwas Festliches, das sich gut vorbereiten lässt'],
  thomas: ['Entenbrust, knusprig'],
  mia: ['Bratapfel mit Vanilleeis'],
  ben: ['Viele Klöße'],
  ruth: ['Rotkohl wie früher'],
  karl: ['Nichts Experimentelles'],
  gerda: ['Eine leichte Suppe vorweg'],
  heinz: ['Ente, gut durch'],
};

async function seedScenario(scenario: Scenario, passwordHash: string) {
  const menu = christmasMenu(scenario);
  const tenant = await prisma.tenant.create({ data: { name: 'Familie Muster' } });
  const people = [
    ['Anna Muster (Mutter)', 'anna', 'omnivore', []],
    ['Thomas Muster (Vater)', 'thomas', 'omnivore', []],
    ['Mia (9)', 'mia', 'omnivore', []],
    ['Ben (6)', 'ben', 'omnivore', ['Fisch', 'Garnelen']],
    ['Oma Ruth (Gast)', 'ruth', 'omnivore', []],
    ['Opa Karl (Gast)', 'karl', 'omnivore', []],
    ...(scenario === 'a' ? [
      ['Gerda Berger (Schwiegereltern)', 'gerda', 'omnivore', []],
      ['Heinz Berger (Schwiegereltern)', 'heinz', 'omnivore', []],
    ] : []),
  ] as string[][];

  for (const [index, person] of people.entries()) {
    await prisma.user.create({
      data: {
        tenantId: tenant.id,
        email: index === 0 ? `demo-${scenario}@example.test` : `demo-${scenario}-${person[1]}@example.test`,
        passwordHash: index === 0 ? passwordHash : null,
        displayName: person[0],
        role: 'member',
        profile: { create: { dietType: person[2], dislikes: person[3] ? [person[3]].flat() : [], goals: (wishesBySlug[person[1]] || []).map((wish) => `wunsch:${wish}`) } },
      },
    });
  }

  const weekPlan = await prisma.weekPlan.create({
    data: { tenantId: tenant.id, weekStartDate: new Date('2026-12-21T00:00:00.000Z'), status: 'confirmed' },
  });
  const controls = [`start:${menu.start}`, `serve:${menu.serve}`, ...(menu.countdown ? ['modus:countdown'] : [])];
  const hasStarter = menu.recipes.some((entry) => entry.tags.includes('gang:vorspeise'));
  const mealTimes = menu.recipes.map((entry) => entry.tags.includes('gang:vorspeise')
    ? '19:00'
    : entry.tags.includes('gang:hauptgang') ? (hasStarter ? '19:40' : '19:00') : (hasStarter ? '20:30' : '19:45'));

  for (const [index, entry] of menu.recipes.entries()) {
    const created = await prisma.recipe.create({
      data: {
        tenantId: tenant.id, title: entry.title, description: entry.description, servings: entry.servings,
        prepTimeMinutes: entry.instructions.reduce((max, value) => Math.max(max, value.start_minute), 0),
        cookTimeMinutes: entry.instructions.reduce((sum, value) => sum + value.time_minutes, 0),
        difficulty: 'mittel', ingredients: entry.ingredients, instructions: entry.instructions, tags: entry.tags,
      },
    });
    await prisma.plannedMeal.create({
      data: { weekPlanId: weekPlan.id, dayOfWeek: 3, mealTime: mealTimes[index], mealType: 'dinner', mainDishId: created.id, tags: index === 0 ? controls : [] },
    });
  }

  const laterMeals = [
    { day: 4, time: '13:00', type: 'lunch', title: 'Resteessen Kartoffelsalat' },
    { day: 4, time: '19:00', type: 'dinner', title: 'Raclette' },
    { day: 5, time: '10:00', type: 'breakfast', title: 'Brunch' },
  ];
  for (const later of laterMeals) {
    const created = await prisma.recipe.create({
      data: { tenantId: tenant.id, title: later.title, description: `Leichtes Familienessen: ${later.title}.`, servings: people.length, ingredients: [], instructions: [], tags: [] },
    });
    await prisma.plannedMeal.create({
      data: { weekPlanId: weekPlan.id, dayOfWeek: later.day, mealTime: later.time, mealType: later.type, mainDishId: created.id, tags: [] },
    });
  }

  await prisma.shoppingList.create({
    data: { tenantId: tenant.id, weekPlanId: weekPlan.id, items: { create: shoppingItems(scenario) } },
  });
  await prisma.pantryItem.createMany({ data: pantryItems(scenario).map((item) => ({ tenantId: tenant.id, ...item })) });
  return { scenario, recipes: menu.recipes.length + laterMeals.length, meals: menu.recipes.length + laterMeals.length, items: shoppingItems(scenario).length };
}

async function main() {
  const demoTenants = await prisma.tenant.findMany({
    where: { users: { some: { email: { startsWith: 'demo-', endsWith: '@example.test' } } } },
    select: { id: true },
  });
  await prisma.tenant.deleteMany({ where: { id: { in: demoTenants.map((tenant) => tenant.id) } } });

  const passwordHash = await hashPassword('demo1234');
  const summary = [];
  for (const scenario of scenarios) summary.push(await seedScenario(scenario, passwordHash));
  console.table(summary);
}

main()
  .catch((error) => {
    console.error('Demo-Seed fehlgeschlagen:', error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
