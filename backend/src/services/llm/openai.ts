// OpenAI LLM Service

// Dynamic import to avoid errors if package not installed
let OpenAI: any;
try {
  OpenAI = require('openai').default;
} catch (e) {
  // Will be handled in constructor
}
import { LLMService, LLMMessage, LLMResponse, LLMChatOptions } from './types';

export class OpenAILLMService implements LLMService {
  private client: OpenAI;
  private defaultModel: string;

  constructor() {
    if (!OpenAI) {
      throw new Error('openai package is not installed');
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY environment variable is required');
    }

    this.client = new OpenAI({
      apiKey,
    });

    this.defaultModel = process.env.OPENAI_MODEL || 'gpt-4o-mini';
  }

  async chat(messages: LLMMessage[], options?: LLMChatOptions): Promise<LLMResponse> {
    try {
      const completion = await this.client.chat.completions.create({
        model: options?.model || this.defaultModel,
        messages: messages.map((msg) => ({
          role: msg.role,
          content: msg.content,
        })),
        temperature: options?.temperature ?? 0.7,
        max_tokens: options?.max_tokens ?? 1000,
      });

      const assistantMessage = completion.choices[0]?.message?.content || 'Keine Antwort erhalten.';

      return {
        message: assistantMessage,
        usage: {
          prompt_tokens: completion.usage?.prompt_tokens,
          completion_tokens: completion.usage?.completion_tokens,
          total_tokens: completion.usage?.total_tokens,
        },
      };
    } catch (error: any) {
      console.error('OpenAI API error:', error);
      throw new Error(`OpenAI API Fehler: ${error.message || 'Unbekannter Fehler'}`);
    }
  }
}

