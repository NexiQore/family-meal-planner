// Demo-Familie für die Wünsche-Ansicht (Keynote). Reine Anzeigedaten, keine API.
export type FamilyMember = { name: string; rolle: string; wunsch: string; abneigung: string; ziel: string; farbe: string };

export const FAMILY: FamilyMember[] = [
  { name: 'Mama', rolle: 'Familie', wunsch: 'Festlich wie im Sternerestaurant, viel Gemüse', abneigung: 'Rosenkohl', ziel: 'Sterne', farbe: '#2F6B4F' },
  { name: 'Junior', rolle: 'Familie', wunsch: 'Klöße, keine Experimente auf dem Teller', abneigung: 'Krustentiere', ziel: 'Einfach', farbe: '#C9A24B' },
  { name: 'Sophie', rolle: 'Familie', wunsch: 'Bratapfel, ein Dessert das nach Weihnachten aussieht', abneigung: 'Pilze', ziel: 'Exklusiv', farbe: '#B23A3A' },
  { name: 'Lena', rolle: 'Familie', wunsch: 'Apfelrotkohl und Klöße wie früher', abneigung: 'rohes Fleisch', ziel: 'Bodenständig', farbe: '#5B7F95' },
  { name: 'Daniel', rolle: 'Freunde', wunsch: 'Ente mit kräftiger Soße, klassische Beilagen', abneigung: 'Innereien', ziel: 'Bodenständig', farbe: '#7A5C99' },
  { name: 'Simone', rolle: 'Freunde', wunsch: 'Knusprige Ente und reichlich Soße', abneigung: 'Ziegenkäse', ziel: 'Exklusiv', farbe: '#A8842F' },
  { name: 'Greg', rolle: 'Freunde', wunsch: 'Etwas Herzhaftes, gern mit Klößen', abneigung: 'nichts', ziel: 'Einfach', farbe: '#4A8B6F' },
];
