// LLM Prompt Templates

import { LLMMessage } from './types';
import { AnonymizedProfile } from '../../utils/anonymization';

export function buildPlanningPrompt(
  userMessage: string,
  profiles: AnonymizedProfile[],
  chatHistory: LLMMessage[]
): LLMMessage[] {
  const mealPlanSchema = `{
  "weekPlan": [
    {
      "day": "Montag",
      "day_of_week": 0,
      "meal_time": "18:00",
      "mainDish": {
        "title": "Rezeptname",
        "description": "Kurze Beschreibung",
        "ingredients": [
          {"name": "Zutat", "amount": "500", "unit": "g"}
        ]
      },
      "alternatives": [
        {
          "user_id": "user-uuid",
          "alternativeDish": {
            "title": "Alternatives Rezept",
            "description": "Beschreibung",
            "ingredients": []
          },
          "reason": "Grund für Alternative"
        }
      ]
    }
  ]
}`;

  // Build efficient profile summary for GPT-4o-mini
  const profileSummary = profiles.length > 0
    ? profiles
        .map(
          (p) => `user_id:${p.user_id}|diet:${p.diet_type}|allergies:${p.allergies.join(',') || 'none'}|dislikes:${p.dislikes.join(',') || 'none'}|goals:${p.goals.join(',') || 'none'}${p.health_restrictions && p.health_restrictions_description ? `|health:${p.health_restrictions_description}` : ''}`
        )
        .join(';')
    : 'Keine Profile vorhanden';

  const systemPrompt = `Du bist ein Essensplanungs-Assistent für Familien.

REGELN:
- Berücksichtige Allergien/Gesundheit (ABSOLUT), Vorlieben/Abneigungen (bestmöglich)
- Antworte auf Deutsch, sei freundlich und praktisch

PROFILE: ${profileSummary}

WOCHENPLAN-FORMAT (nur wenn explizit gefragt, NUR JSON, keine Erklärungen):
${mealPlanSchema}

FORMAT-HINWEISE:
- day_of_week: 0=Mo, 1=Di, 2=Mi, 3=Do, 4=Fr, 5=Sa, 6=So
- meal_time: "HH:MM" (z.B. "18:00")
- Genau 7 Tage, alle day_of_week 0-6 vorhanden

Antworte auf die Nachricht:`;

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
