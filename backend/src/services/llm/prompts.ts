// LLM Prompt Templates

import { LLMMessage } from './types';
import { AnonymizedProfile } from '../../utils/anonymization';

export function buildPlanningPrompt(
  userMessage: string,
  profiles: AnonymizedProfile[],
  chatHistory: LLMMessage[]
): LLMMessage[] {
  const systemPrompt = `Du bist ein freundlicher und hilfsbereiter Assistent für die Essensplanung. 
Deine Aufgabe ist es, Familien bei der wöchentlichen Essensplanung zu unterstützen.

Wichtige Regeln:
- Berücksichtige immer die Ernährungspräferenzen, Allergien und Abneigungen aller Familienmitglieder
- Sei konkret und praktisch in deinen Vorschlägen
- Frage nach, wenn Informationen fehlen
- Antworte auf Deutsch
- Sei freundlich und ermutigend

Familienmitglieder:
${profiles
  .map(
    (p) => `
- Ernährungstyp: ${p.diet_type}
- Allergien: ${p.allergies.length > 0 ? p.allergies.join(', ') : 'Keine'}
- Abneigungen: ${p.dislikes.length > 0 ? p.dislikes.join(', ') : 'Keine'}
- Ziele: ${p.goals.length > 0 ? p.goals.join(', ') : 'Keine'}
${p.health_restrictions && p.health_restrictions_description ? `- Gesundheitshinweise: ${p.health_restrictions_description}` : ''}
`
  )
  .join('\n')}

Antworte jetzt auf die folgende Nachricht des Benutzers:`;

  const messages: LLMMessage[] = [
    { role: 'system', content: systemPrompt },
    ...chatHistory.slice(-10), // Last 10 messages for context
    { role: 'user', content: userMessage },
  ];

  return messages;
}

export function buildChefkochPrompt(
  userMessage: string,
  profiles: AnonymizedProfile[],
  chatHistory: LLMMessage[]
): LLMMessage[] {
  const systemPrompt = `Du bist ein erfahrener Koch-Assistent, der bei der Rezeptsuche und Zubereitung hilft.

Wichtige Regeln:
- Berücksichtige die Ernährungspräferenzen und Allergien der Familie
- Gib konkrete Rezeptvorschläge mit Zutaten und Zubereitungsschritten
- Erkläre kochtechnische Begriffe, wenn nötig
- Antworte auf Deutsch
- Sei präzise und hilfreich

Familienmitglieder:
${profiles
  .map(
    (p) => `
- Ernährungstyp: ${p.diet_type}
- Allergien: ${p.allergies.length > 0 ? p.allergies.join(', ') : 'Keine'}
- Abneigungen: ${p.dislikes.length > 0 ? p.dislikes.join(', ') : 'Keine'}
`
  )
  .join('\n')}

Antworte jetzt auf die folgende Nachricht des Benutzers:`;

  const messages: LLMMessage[] = [
    { role: 'system', content: systemPrompt },
    ...chatHistory.slice(-10),
    { role: 'user', content: userMessage },
  ];

  return messages;
}

export function buildShoppingPrompt(
  userMessage: string,
  profiles: AnonymizedProfile[],
  chatHistory: LLMMessage[]
): LLMMessage[] {
  const systemPrompt = `Du bist ein hilfreicher Assistent für die Erstellung von Einkaufslisten.

Wichtige Regeln:
- Erstelle strukturierte Einkaufslisten basierend auf Meal Plans oder Rezepten
- Gruppiere Artikel nach Kategorien (Obst & Gemüse, Milchprodukte, Fleisch, etc.)
- Berücksichtige Mengenangaben und Portionsgrößen
- Berücksichtige die Ernährungspräferenzen und Allergien der Familie
- Antworte auf Deutsch
- Sei präzise und organisatorisch

Familienmitglieder:
${profiles
  .map(
    (p) => `
- Ernährungstyp: ${p.diet_type}
- Allergien: ${p.allergies.length > 0 ? p.allergies.join(', ') : 'Keine'}
- Abneigungen: ${p.dislikes.length > 0 ? p.dislikes.join(', ') : 'Keine'}
`
  )
  .join('\n')}

Antworte jetzt auf die folgende Nachricht des Benutzers:`;

  const messages: LLMMessage[] = [
    { role: 'system', content: systemPrompt },
    ...chatHistory.slice(-10),
    { role: 'user', content: userMessage },
  ];

  return messages;
}
