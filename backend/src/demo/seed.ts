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

// Mengen: Basis für 6 Personen, Szenario a skaliert mit 4/3 (Demo-Sollwerte laut Skript, keine Echtdaten)
const scaleAmount = (value: number, factor: number) => Math.round(value * factor * 100) / 100;

function christmasMenu(scenario: Scenario): { start: string; serve: string; countdown: boolean; recipes: RecipeSeed[] } {
  if (scenario === 'c') return {
    start: '17:30', serve: '19:00', countdown: false,
    recipes: [
      recipe('Kürbissuppe', 6, ['gang:vorspeise', 'glutenfrei'], [step(1, 'Kürbis und Zwiebeln schneiden', 20, 0), step(2, 'Mit glutenfreier Brühe weich kochen und pürieren', 30, 20)], [ingredient('Kürbis', 1.5, 'kg'), ingredient('Zwiebeln', 3, 'Stück'), ingredient('Glutenfreie Gemüsebrühe', 1.5, 'l')]),
      recipe('Pilzrisotto mit Parmesan und Feldsalat', 6, ['gang:hauptgang', 'glutenfrei', 'ersatzgericht'], [step(1, 'Pilze kräftig anbraten und beiseitestellen', 12, 0), step(2, 'Risottoreis glasig dünsten', 5, 10), step(3, 'Glutenfreie Brühe nach und nach einrühren', 25, 15), step(4, 'Pilze, Butter und Parmesan unterheben', 8, 40), step(5, 'Feldsalat mit Zitrone und Kräutern anrichten', 8, 42)], [ingredient('Risottoreis', 500, 'g'), ingredient('Pilze', 800, 'g'), ingredient('Parmesan', 180, 'g'), ingredient('Butter', 80, 'g'), ingredient('Glutenfreie Gemüsebrühe', 1.5, 'l'), ingredient('Feldsalat', 250, 'g')], 'Konkretes Ersatzgericht aus bestätigten Vorräten; frische Kräuter und Zitrone werden ergänzt.'),
      recipe('Apfelkompott mit Vanillecreme', 6, ['gang:dessert', 'glutenfrei'], [step(1, 'Äpfel in Butter dünsten und mit Zucker karamellisieren', 20, 55)], [ingredient('Äpfel', 1, 'kg'), ingredient('Zucker', 60, 'g'), ingredient('Butter', 30, 'g')], 'Glutenfrei zubereitet.'),
    ],
  };

  if (scenario === 'd') return {
    start: '18:15', serve: '19:00', countdown: true,
    recipes: [
      recipe('Entenbrust aus der Pfanne mit vorbereitetem Rotkohl und schnellen Klößen', 6, ['gang:hauptgang', 'ente', 'glutenfrei'], [
        step(1, 'Voraussetzungen prüfen (Ente aufgetaut?), Wasser und vorbereiteten Rotkohl aufsetzen', 5, 0),
        step(2, 'Entenbrust nach Dicke in der Pfanne braten, Garzustand prüfen', 20, 5),
        step(3, 'Schnelle Klöße garen', 15, 8),
        step(4, 'Entenbrust ruhen lassen, Klöße und Rotkohl anrichten', 15, 25),
        step(5, 'Puffer: Garzustand kontrollieren, Teller wärmen', 5, 40),
      ], [ingredient('Entenbrust', 6, 'Stück'), ingredient('Rotkohl, vorbereitet', 1, 'Glas'), ingredient('Glutenfreie schnelle Klöße', 2, 'Beutel')]),
      recipe('Warmes Apfeldessert', 6, ['gang:dessert', 'glutenfrei'], [step(1, 'Äpfel in Butter dünsten, warm anrichten', 12, 28)], [ingredient('Äpfel', 6, 'Stück'), ingredient('Butter', 30, 'g'), ingredient('Zucker', 40, 'g')]),
    ],
  };

  const f = scenario === 'a' ? 4 / 3 : 1;
  const servings = scenario === 'a' ? 8 : 6;
  const n = (value: number) => scaleAmount(value, f);
  const soup = recipe('Kürbis-Orangen-Suppe mit gerösteten Haselnüssen', servings, ['gang:vorspeise', 'glutenfrei'], scenario === 'a' ? [
    step(1, 'Tisch ausziehen und für 8 Personen eindecken', 20, 0), step(2, 'Kürbis und Zwiebeln schneiden (Suppe vorgezogen)', 30, 0), step(3, 'Suppe kochen, pürieren und mit Orange abschmecken', 40, 30),
  ] : scenario === 'b' ? [
    step(1, 'Kürbis und Zwiebeln schneiden', 30, 0), step(2, 'Suppe kochen, pürieren und mit Orange abschmecken', 40, 30), step(3, 'Suppe vor dem Servieren erwärmen', 10, 225),
  ] : [
    step(1, 'Kürbis und Zwiebeln schneiden', 30, 60), step(2, 'Suppe kochen, pürieren und mit Orange abschmecken', 40, 90),
  ], [ingredient('Kürbis', n(1.5), 'kg'), ingredient('Glutenfreie Gemüsebrühe', n(1.5), 'l'), ingredient('Orangen', n(3), 'Stück'), ingredient('Haselnüsse', n(75), 'g'), ingredient('Zwiebeln', n(3), 'Stück')]);
  const duckIngredients = [ingredient('Entenbrust', n(6), 'Stück'), ingredient('Apfelrotkohl', n(1.5), 'kg'), ingredient('Äpfel', n(3), 'Stück'), ingredient('Glutenfreie Kartoffelklöße', n(12), 'Stück'), ingredient('Butter', n(75), 'g')];
  const duck = scenario === 'b'
    ? recipe('Entenbrust aus der Pfanne mit Orangenjus, Apfelrotkohl und Kartoffelklößen aus dem Topf', servings, ['gang:hauptgang', 'ente', 'glutenfrei'], [
      step(1, 'Apfelrotkohl im Topf schmoren (Platte 1)', 90, 30), step(2, 'Orangenjus ansetzen', 25, 120), step(3, 'Klöße im Topf garen (Platte 2)', 30, 225),
      step(4, 'Rotkohl im Topf erwärmen', 15, 235), step(5, 'Entenbrust auf der Hautseite anbraten und in der Pfanne kontrolliert fertig garen', 25, 240), step(6, 'Entenbrust ruhen lassen', 10, 265),
    ], [...duckIngredients, ingredient('Orangen', 3, 'Stück')], 'Alles auf Herd und Pfanne, höchstens drei Platten gleichzeitig.')
    : recipe('Knusprige Entenbrust mit kräftiger Soße, Apfelrotkohl und glutenfreien Klößen', servings, ['gang:hauptgang', 'ente', 'glutenfrei'], scenario === 'a' ? [
      step(1, 'Apfelrotkohl ansetzen', 90, 30), step(2, 'Entenbrust vorbereiten und Jus ansetzen', 25, 120), step(3, 'Entenbrust braten, 1. Durchgang (4 Stück)', 20, 155),
      step(4, 'Entenbrust braten, 2. Durchgang (4 Stück)', 20, 175), step(5, 'Entenbrust ruhen lassen', 15, 195), step(6, 'Kartoffelklöße (16 Stück) garen, in Butterbröseln wenden', 30, 190),
    ] : [
      step(1, 'Apfelrotkohl ansetzen', 90, 30), step(2, 'Entenbrust vorbereiten und Jus ansetzen', 25, 120), step(3, 'Entenbrust braten und ruhen lassen', 55, 155), step(4, 'Kartoffelklöße garen, in Butterbröseln wenden', 30, 190),
    ], [...duckIngredients, ingredient('Orangen', n(3), 'Stück'), ingredient('Glutenfreie Speisestärke', n(20), 'g')], 'Vorbereitung: Rotkohl und Soßenansatz lassen sich am Vortag zubereiten.');
  const apple = scenario === 'b'
    ? recipe('Apfelkompott mit Vanilleeis', servings, ['gang:dessert', 'glutenfrei'], [
      step(1, 'Äpfel würfeln und mit Zucker im Topf garen', 20, 170), step(2, 'Warmes Kompott mit Vanilleeis anrichten', 5, 290),
    ], [ingredient('Äpfel', 6, 'Stück'), ingredient('Zucker', 60, 'g'), ingredient('Vanilleeis', 600, 'ml')], 'Dessertalternative ohne Backofen.')
    : recipe('Bratapfel mit Marzipan, Mandeln und Vanilleeis', servings, ['gang:dessert', 'glutenfrei'], [
      step(1, 'Äpfel füllen', 20, 170), step(2, 'Bratäpfel backen', 40, 190),
    ], [ingredient('Äpfel', n(6), 'Stück'), ingredient('Marzipan', n(150), 'g'), ingredient('Mandeln', n(60), 'g'), ingredient('Vanilleeis', n(600), 'ml')]);

  const recipes = [soup, duck, apple];
  if (scenario === 'a') for (const entry of recipes) entry.title = `${entry.title} (für 8)`;
  return { start: '15:00', serve: '19:00', countdown: false, recipes };
}

type DayMeal = { time: string; gang: string; title: string; wish?: string };
const eveMeals: DayMeal[] = [
  { time: '18:30', gang: 'hauptgang', title: 'Kartoffelsalat mit Würstchen', wish: 'Schwiegereltern' },
];
const boxingDayMeals: DayMeal[] = [
  { time: '13:00', gang: 'hauptgang', title: 'Regenbogenforelle mit Kräuterkartoffeln' },
];

function shoppingItems(scenario: Scenario): ItemSeed[] {
  if (scenario === 'c') return [
    { name: 'Frische Kräuter', category: 'Gemüse', amount: 1, unit: 'Bund', note: 'für das Ersatzmenü' },
    { name: 'Zitrone', category: 'Gemüse', amount: 2, unit: 'Stück', note: 'für das Ersatzmenü' },
  ];
  if (scenario === 'd') return [
    { name: 'Glutenfreie schnelle Klöße', category: 'Trocken', amount: 2, unit: 'Beutel', note: 'fehlt' },
    { name: 'Äpfel', category: 'Gemüse', amount: 6, unit: 'Stück', note: 'fehlt' },
  ];
  const f = scenario === 'a' ? 4 / 3 : 1;
  const n = (value: number) => scaleAmount(value, f);
  const diff = (value: number, unit: string) => scenario === 'a' ? `+${String(scaleAmount(value * (f - 1), 1)).replace('.', ',')} ${unit} gegenüber 6 Personen` : undefined;
  const item = (name: string, category: string, amount: number, unit: string): ItemSeed => ({ name, category, amount: n(amount), unit, note: diff(amount, unit) });
  const list = [
    item('Kürbis', 'Gemüse', 1.5, 'kg'), item('Rotkohl', 'Gemüse', 1.5, 'kg'), item('Orangen', 'Gemüse', 6, 'Stück'), item('Äpfel', 'Gemüse', 9, 'Stück'),
    item('Entenbrust', 'Fleisch', 6, 'Stück'), item('Glutenfreie Gemüsebrühe', 'Trocken', 1.5, 'l'), item('Glutenfreie Kartoffelklöße', 'Trocken', 12, 'Stück'), item('Haselnüsse', 'Trocken', 75, 'g'),
    item('Marzipan', 'Dessert', 150, 'g'), item('Mandeln', 'Dessert', 60, 'g'), item('Vanilleeis', 'Milch', 600, 'ml'),
  ];
  return scenario === 'b' ? list.filter((entry) => !['Marzipan', 'Mandeln'].includes(entry.name)) : list;
}

function pantryItems(scenario: Scenario): PantrySeed[] {
  if (scenario === 'd') return [...commonPantry, { name: 'Entenbrust, tiefgekühlt', amount: 6, unit: 'Stück' }, { name: 'Rotkohl, vorbereitet', amount: 1, unit: 'Glas' }];
  if (scenario !== 'c') return commonPantry;
  return [
    { name: 'Risottoreis', amount: 750, unit: 'g' }, { name: 'Pilze', amount: 1, unit: 'kg' }, { name: 'Parmesan', amount: 250, unit: 'g' },
    { name: 'Feldsalat', amount: 300, unit: 'g' }, { name: 'Kürbis', amount: 2, unit: 'kg' }, { name: 'Zwiebeln', amount: 2, unit: 'kg' },
    { name: 'Äpfel', amount: 1.5, unit: 'kg' }, { name: 'Butter', amount: 250, unit: 'g' }, { name: 'Zucker', amount: 500, unit: 'g' },
    { name: 'Glutenfreie Gemüsebrühe', amount: 2, unit: 'l' },
  ];
}

async function seedScenario(scenario: Scenario, passwordHash: string) {
  const menu = christmasMenu(scenario);
  const tenant = await prisma.tenant.create({ data: { name: 'Familie Muster' } });
  const people = [
    ['Martin (Gastgeber)', 'martin', [], ['simple', 'stars', 'down_to_earth']],
    ['Mama (Familie)', 'mama', ['Rosenkohl'], ['stars']],
    ['Junior (Kind)', 'junior', [], ['simple']],
    ['Sophie (Kind, glutenfrei)', 'sophie', [], ['exclusive']],
    ['Ella (Familienmitglied)', 'ella', ['Innereien'], ['down_to_earth']],
    ['Daniel (Freund)', 'daniel', ['Innereien'], ['down_to_earth']],
    ['Simone (Freundin)', 'simone', ['Ziegenkäse'], ['exclusive']],
    ['Greg (Freund)', 'greg', [], ['simple']],
    ['Gerda Berger (Schwiegereltern)', 'gerda', [], []],
    ['Heinz Berger (Schwiegereltern)', 'heinz', [], []],
  ] as [string, string, string[], string[]][];

  for (const [index, person] of people.entries()) {
    await prisma.user.create({
      data: {
        tenantId: tenant.id,
        email: index === 0 ? `demo-${scenario}@example.test` : `demo-${scenario}-${person[1] as string}@example.test`,
        passwordHash: index === 0 ? passwordHash : null,
        displayName: person[0] as string,
        role: 'member',
        profile: { create: { dietType: 'omnivore', allergies: person[1] === 'sophie' ? ['gluten'] : [], dislikes: person[2], goals: person[3] } },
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
