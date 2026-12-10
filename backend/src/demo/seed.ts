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
      recipe('Kartoffelgratin', 6, ['gang:hauptgang', 'wunsch:Lena'], [step(1, 'Kartoffeln schichten', 20, 10), step(2, 'Gratin backen', 60, 30)], [ingredient('Kartoffeln', 2, 'kg'), ingredient('Sahne', 400, 'ml')]),
      recipe('Bratapfel', 6, ['gang:dessert', 'wunsch:Sophie'], [step(1, 'Äpfel füllen und backen', 35, 45)], [ingredient('Äpfel', 6, 'Stück')]),
    ],
  };

  if (scenario === 'd') return {
    start: '18:15', serve: '19:00', countdown: true,
    recipes: [
      recipe('Rosa Entenbrust aus der Pfanne mit Apfelrotkohl und Klößen aus dem Beutel', 6, ['gang:hauptgang', 'ente', 'wunsch:Daniel und Simone'], [
        step(1, 'Rotkohl erhitzen', 35, 0),
        step(2, 'Klöße garen', 20, 10),
        step(3, 'Ente in der Pfanne braten', 25, 20),
      ], [ingredient('Entenbrust', 6, 'Stück'), ingredient('Rotkohl', 1, 'Glas'), ingredient('Kartoffelklöße', 2, 'Beutel')]),
      recipe('Bratapfel Mikrowellen-Express', 6, ['gang:dessert', 'wunsch:Sophie'], [step(1, 'Bratapfel in der Mikrowelle garen', 5, 40)], [ingredient('Äpfel', 6, 'Stück')]),
    ],
  };

  const servings = scenario === 'a' ? 8 : 6;
  const soup = recipe('Kürbis-Orangen-Suppe mit gerösteten Haselnüssen', servings, ['gang:vorspeise', 'vegan', 'wunsch:Mama'], scenario === 'a' ? [
    step(1, 'Tisch ausziehen und für 8 Personen eindecken', 20, 0), step(2, 'Kürbis und Zwiebeln schneiden', 30, 0), step(3, 'Suppe kochen, pürieren und mit Orange abschmecken', 40, 30),
  ] : [
    step(1, 'Kürbis und Zwiebeln schneiden', 30, 0), step(2, 'Suppe kochen, pürieren und mit Orange abschmecken', 40, 30),
  ], [ingredient('Kürbis', 1.5, 'kg'), ingredient('Orangen', 2, 'Stück'), ingredient('Haselnüsse', 80, 'g'), ingredient('Zwiebeln', 2, 'Stück')]);
  const duck = scenario === 'b'
    ? recipe('Rosa Entenbrust aus der Pfanne mit Orangenjus, Apfelrotkohl und Kartoffelklößen', 6, ['gang:hauptgang', 'ente', 'ofen defekt', 'wunsch:Daniel und Simone'], [
      step(1, 'Apfelrotkohl im Topf schmoren', 90, 30), step(2, 'Orangenjus ansetzen', 25, 110), step(3, 'Entenbrust braten', 25, 175), step(4, 'Klöße garen', 30, 190),
    ], [ingredient('Entenbrust', 6, 'Stück'), ingredient('Rotkohl', 1, 'Kopf'), ingredient('Äpfel', 3, 'Stück'), ingredient('Kartoffelklöße', 2, 'Pakete')], 'Ofen defekt – alles auf Herd und Pfanne. Kundendienst Ofen: 27.12.')
    : recipe('Rosa Entenbrust mit Orangenjus, Apfelrotkohl und Kartoffelklößen mit Butterbröseln', servings, ['gang:hauptgang', 'ente', 'wunsch:Daniel und Simone'], [
      step(1, 'Apfelrotkohl ansetzen', 90, 30), step(2, 'Entenbrust vorbereiten und Jus ansetzen', 25, 110), step(3, 'Entenbrust braten und ruhen lassen', 55, 155), step(4, 'Kartoffelklöße garen, in Butterbröseln wenden', 30, 190),
    ], [ingredient('Entenbrust', servings, 'Stück'), ingredient('Orangen', 2, 'Stück'), ingredient('Rotkohl', 1, 'Kopf'), ingredient('Äpfel', 3, 'Stück'), ingredient('Kartoffelklöße', 2, 'Pakete')]);
  const apple = scenario === 'b'
    ? recipe('Bratapfel aus dem Topf mit Marzipan, Mandeln und Vanillesoße', 6, ['gang:dessert', 'ofen defekt', 'wunsch:Sophie'], [
      step(1, 'Äpfel füllen', 20, 170), step(2, 'Apfel im Topf garen', 40, 190),
    ], [ingredient('Äpfel', 6, 'Stück'), ingredient('Marzipan', 150, 'g'), ingredient('Vanillesoße', 1, 'Packung')], 'Ofen defekt – gart im Topf mit Deckel auf dem Herd.')
    : recipe('Bratapfel mit Marzipan, Mandeln und Vanillesoße', servings, ['gang:dessert', 'wunsch:Sophie'], [
      step(1, 'Äpfel füllen', 20, 170), step(2, 'Bratäpfel backen', 40, 190),
    ], [ingredient('Äpfel', servings, 'Stück'), ingredient('Marzipan', 150, 'g'), ingredient('Mandeln', 60, 'g'), ingredient('Vanillesoße', 1, 'Packung')]);

  return { start: '15:00', serve: '19:00', countdown: false, recipes: [soup, duck, apple] };
}

type DayMeal = { time: string; gang: string; title: string; wish?: string };
const eveMeals: DayMeal[] = [
  { time: '18:30', gang: 'vorspeise', title: 'Feldsalat mit Birne, Walnüssen und mildem Ziegenkäse', wish: 'Mama' },
  { time: '18:30', gang: 'hauptgang', title: 'Lauwarmer Kartoffelsalat mit Apfel, Gewürzgurke und feinen Würstchen', wish: 'Junior' },
  { time: '18:30', gang: 'dessert', title: 'Zimtparfait mit heißen Sauerkirschen', wish: 'Sophie' },
];
const boxingDayMeals: DayMeal[] = [
  { time: '13:00', gang: 'vorspeise', title: 'Geräucherte Forellencreme auf Pumpernickel mit Meerrettich' },
  { time: '13:00', gang: 'hauptgang', title: 'Regenbogenforelle auf gebratenen Kloßtalern mit warmem Apfelrotkohl', wish: 'Lena' },
  { time: '13:00', gang: 'dessert', title: 'Stollencreme mit Orange und Vanille' },
];

function shoppingItems(scenario: Scenario): ItemSeed[] {
  if (scenario === 'basis' || scenario === 'b') return [
    { name: 'Kürbis', category: 'Gemüse', amount: 1.5, unit: 'kg' }, { name: 'Rotkohl', category: 'Gemüse', amount: 1, unit: 'Kopf' },
    { name: 'Orangen', category: 'Gemüse', amount: 4, unit: 'Stück' }, { name: 'Äpfel', category: 'Gemüse', amount: 9, unit: 'Stück' },
    { name: 'Entenbrust', category: 'Fleisch', amount: 6, unit: 'Stück' }, { name: 'Vanillesoße', category: 'Milch', amount: 1, unit: 'Packung' },
    { name: 'Kartoffelklöße', category: 'Trocken', amount: 2, unit: 'Pakete' }, { name: 'Haselnüsse', category: 'Trocken', amount: 80, unit: 'g' },
    { name: 'Marzipan', category: 'Dessert', amount: 150, unit: 'g' }, { name: 'Mandeln', category: 'Dessert', amount: 60, unit: 'g' },
  ];
  if (scenario === 'a') return [
    { name: 'Kürbis', category: 'Gemüse', amount: 2, unit: 'kg' }, { name: 'Rotkohl', category: 'Gemüse', amount: 2, unit: 'Kopf' }, { name: 'Orangen', category: 'Gemüse', amount: 5, unit: 'Stück' },
    { name: 'Äpfel', category: 'Gemüse', amount: 12, unit: 'Stück' }, { name: 'Entenbrust', category: 'Fleisch', amount: 8, unit: 'Stück' },
    { name: 'Sahne', category: 'Milch', amount: 400, unit: 'ml' }, { name: 'Vanillesoße', category: 'Milch', amount: 2, unit: 'Packung' },
    { name: 'Kartoffelklöße', category: 'Trocken', amount: 3, unit: 'Pakete' }, { name: 'Haselnüsse', category: 'Trocken', amount: 100, unit: 'g' },
    { name: 'Marzipan', category: 'Dessert', amount: 200, unit: 'g' }, { name: 'Mandeln', category: 'Dessert', amount: 80, unit: 'g' },
  ];
  if (scenario === 'c') return [{ name: 'Sahne', category: 'Milch', amount: 400, unit: 'ml', note: 'Tankstelle' }];
  return [
    { name: 'Entenbrust', category: 'Fleisch', amount: 6, unit: 'Stück' }, { name: 'Rotkohl', category: 'Gemüse', amount: 1, unit: 'Glas' },
    { name: 'Kartoffelklöße', category: 'Trocken', amount: 2, unit: 'Beutel' }, { name: 'Äpfel', category: 'Gemüse', amount: 6, unit: 'Stück' },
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

async function seedScenario(scenario: Scenario, passwordHash: string) {
  const menu = christmasMenu(scenario);
  const tenant = await prisma.tenant.create({ data: { name: 'Familie Muster' } });
  const people = [
    ['Martin (Gastgeber)', 'martin', 'omnivore', [], ['simple', 'stars']],
    ['Mama (Familie)', 'mama', 'omnivore', ['Rosenkohl'], ['stars']],
    ['Junior (Familie)', 'junior', 'omnivore', ['Krustentiere (Allergie)'], ['simple']],
    ['Sophie (Familie)', 'sophie', 'omnivore', ['Pilze'], ['exclusive']],
    ['Lena (Familie)', 'lena', 'omnivore', ['rohes Fleisch'], ['down_to_earth']],
    ['Daniel (Freunde)', 'daniel', 'omnivore', ['Innereien'], ['down_to_earth']],
    ['Simone (Freunde)', 'simone', 'omnivore', ['Ziegenkäse'], ['exclusive']],
    ['Greg (Freunde)', 'greg', 'omnivore', [], ['simple']],
    ...(scenario === 'a' ? [
      ['Gerda Berger (Schwiegereltern)', 'gerda', 'omnivore', [], []],
      ['Heinz Berger (Schwiegereltern)', 'heinz', 'omnivore', [], []],
    ] : []),
  ] as (string | string[])[][];

  for (const [index, person] of people.entries()) {
    await prisma.user.create({
      data: {
        tenantId: tenant.id,
        email: index === 0 ? `demo-${scenario}@example.test` : `demo-${scenario}-${person[1] as string}@example.test`,
        passwordHash: index === 0 ? passwordHash : null,
        displayName: person[0] as string,
        role: 'member',
        profile: { create: { dietType: person[2] as string, dislikes: person[3] as string[], goals: person[4] as string[] } },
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
      data: { weekPlanId: weekPlan.id, dayOfWeek: 4, mealTime: mealTimes[index], mealType: 'dinner', mainDishId: created.id, tags: index === 0 ? controls : [] },
    });
  }

  // Heiligabend (Do) und 2. Feiertag (Sa): im Menü- und Wochenplan sichtbar, ohne Rezept/Einkauf
  const otherDays: [number, DayMeal[]][] = [[3, eveMeals], [5, boxingDayMeals]];
  for (const [day, dayMeals] of otherDays) {
    for (const later of dayMeals) {
      const created = await prisma.recipe.create({
        data: {
          tenantId: tenant.id, title: later.title, description: day === 3 ? 'Heiligabend: leicht und fast vollständig vorbereitet.' : '2. Weihnachtstag: Beilagen elegant veredelt.',
          servings: 6, ingredients: [], instructions: [], tags: [`gang:${later.gang}`, ...(later.wish ? [`wunsch:${later.wish}`] : [])],
        },
      });
      await prisma.plannedMeal.create({
        data: { weekPlanId: weekPlan.id, dayOfWeek: day, mealTime: later.time, mealType: 'dinner', mainDishId: created.id, tags: [] },
      });
    }
  }

  await prisma.shoppingList.create({
    data: { tenantId: tenant.id, weekPlanId: weekPlan.id, items: { create: shoppingItems(scenario) } },
  });
  await prisma.pantryItem.createMany({ data: pantryItems(scenario).map((item) => ({ tenantId: tenant.id, ...item })) });
  const total = menu.recipes.length + eveMeals.length + boxingDayMeals.length;
  return { scenario, recipes: total, meals: total, items: shoppingItems(scenario).length };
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
