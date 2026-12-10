// Demo-Familie für die Wünsche-Ansicht (Keynote). Reine Anzeigedaten, keine API.
export type FamilyMember = { name: string; rolle: string; wunsch: string; abneigung: string; ziel: string; farbe: string };

export const FAMILY: FamilyMember[] = [
  { name: 'Mama', rolle: 'Familie', wunsch: 'Ente mit Klößen und viel Soße', abneigung: 'Rosenkohl', ziel: 'Klassisch', farbe: '#2F6B4F' },
  { name: 'Junior', rolle: 'Familie', wunsch: 'Garnelen', abneigung: 'Pilze', ziel: 'Einfach', farbe: '#C9A24B' },
  { name: 'Sophie', rolle: 'Familie', wunsch: 'Etwas Veganes', abneigung: 'Fleisch', ziel: 'Vegan', farbe: '#B23A3A' },
  { name: 'Lena', rolle: 'Familie', wunsch: 'Käsefondue', abneigung: 'Innereien', ziel: 'Gemütlich', farbe: '#5B7F95' },
  { name: 'Daniel', rolle: 'Freunde', wunsch: 'Steak', abneigung: 'Ziegenkäse', ziel: 'Herzhaft', farbe: '#7A5C99' },
  { name: 'Simone', rolle: 'Freunde', wunsch: 'Sushi', abneigung: 'Koriander', ziel: 'Leicht', farbe: '#A8842F' },
  { name: 'Greg', rolle: 'Freunde', wunsch: 'Raclette', abneigung: 'nichts', ziel: 'Gesellig', farbe: '#4A8B6F' },
];
