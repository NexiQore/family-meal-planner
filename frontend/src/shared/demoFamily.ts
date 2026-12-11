// Bühnendaten für die Wunschansicht. Die Reihenfolge folgt der Masterfassung.
export type FamilyMember = {
  id: string;
  name: string;
  rolle: string;
  wunsch: string;
  hinweis?: string;
  farbe: string;
};

export const FAMILY: FamilyMember[] = [
  { id: 'mama', name: 'Mama', rolle: 'Familie', wunsch: 'Ente mit Klößen und viel Soße', farbe: '#8E3B46' },
  { id: 'junior', name: 'Junior', rolle: 'Kind', wunsch: 'Garnelen', farbe: '#C58B2A' },
  { id: 'sophie', name: 'Sophie', rolle: 'Kind', wunsch: 'Glutenfreie Pasta', hinweis: 'glutenfrei', farbe: '#4E7C59' },
  { id: 'ella', name: 'Ella', rolle: 'Familienmitglied', wunsch: 'Käsefondue', hinweis: 'Ella aus der Familie', farbe: '#657DA0' },
  { id: 'daniel', name: 'Daniel', rolle: 'Freund', wunsch: 'Steak', farbe: '#76558B' },
  { id: 'simone', name: 'Simone', rolle: 'Freundin', wunsch: 'Sushi', farbe: '#A16C38' },
  { id: 'greg', name: 'Greg', rolle: 'Freund', wunsch: 'Raclette', farbe: '#397B71' },
  { id: 'schwiegereltern', name: 'Schwiegereltern', rolle: '2 Personen', wunsch: 'Kartoffelsalat mit Würstchen', farbe: '#6A6259' },
];
