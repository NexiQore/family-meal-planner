// Mock LLM Service for development/testing

import { LLMService, LLMMessage, LLMResponse, LLMChatOptions } from './types';

export class MockLLMService implements LLMService {
  async chat(messages: LLMMessage[], options?: LLMChatOptions): Promise<LLMResponse> {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 500));

    const lastMessage = messages[messages.length - 1];
    const userMessage = lastMessage?.content || '';

    // Simple mock responses based on keywords
    let response = 'Ich verstehe deine Anfrage. ';

    if (userMessage.toLowerCase().includes('wochenplan') || userMessage.toLowerCase().includes('planung')) {
      response +=
        'Ich kann dir helfen, einen Wochenplan zu erstellen. Bitte teile mir mit, welche Präferenzen du hast, z.B. vegetarisch, schnell, für 4 Personen.';
    } else if (userMessage.toLowerCase().includes('rezept') || userMessage.toLowerCase().includes('kochen')) {
      response +=
        'Gerne helfe ich dir bei der Rezeptsuche. Was möchtest du kochen? Hast du bestimmte Zutaten oder Präferenzen?';
    } else if (userMessage.toLowerCase().includes('allergie') || userMessage.toLowerCase().includes('unverträglichkeit')) {
      response +=
        'Ich berücksichtige gerne deine Allergien und Unverträglichkeiten. Bitte teile mir mit, welche Lebensmittel du meiden musst.';
    } else {
      response +=
        'Ich bin dein Assistent für die Essensplanung. Wie kann ich dir helfen? Möchtest du einen Wochenplan erstellen, Rezepte finden oder eine Einkaufsliste generieren?';
    }

    return {
      message: response,
      usage: {
        prompt_tokens: 50,
        completion_tokens: 30,
        total_tokens: 80,
      },
    };
  }
}

