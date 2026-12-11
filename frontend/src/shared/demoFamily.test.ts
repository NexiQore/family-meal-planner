import { FAMILY } from './demoFamily';

describe('Masterfassung der Demo-Wünsche', () => {
  it('hält Personen, Reihenfolge und Wünsche fest', () => {
    expect(FAMILY.map((person) => person.id)).toEqual([
      'mama', 'junior', 'sophie', 'ella', 'daniel', 'simone', 'greg', 'schwiegereltern',
    ]);
    expect(FAMILY.map((person) => person.wunsch)).toEqual([
      'Ente mit Klößen und viel Soße',
      'Garnelen',
      'Glutenfreie Pasta',
      'Käsefondue',
      'Steak',
      'Sushi',
      'Raclette',
      'Kartoffelsalat mit Würstchen',
    ]);
  });

  it('kennzeichnet Sophie glutenfrei und Ella als Familienmitglied', () => {
    expect(FAMILY.find((person) => person.id === 'sophie')?.hinweis).toBe('glutenfrei');
    expect(FAMILY.find((person) => person.id === 'ella')?.rolle).toBe('Familienmitglied');
    expect(JSON.stringify(FAMILY).toLocaleLowerCase('de-DE')).not.toMatch(/vegan|pflanzlich|lena/);
  });
});
