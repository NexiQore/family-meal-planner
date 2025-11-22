// Mistral AI LLM Service

// Dynamic import to avoid errors if package not installed
let MistralClient: any;
try {
  MistralClient = require('@mistralai/mistralai').default;
} catch (e) {
  // Will be handled in constructor
}
import { LLMService, LLMMessage, LLMResponse, LLMChatOptions } from './types';

export class MistralLLMService implements LLMService {
  private client: MistralClient;
  private defaultModel: string;

  constructor() {
    if (!MistralClient) {
      throw new Error('@mistralai/mistralai package is not installed');
    }

    const apiKey = process.env.MISTRAL_API_KEY;
    if (!apiKey) {
      throw new Error('MISTRAL_API_KEY environment variable is required');
    }

    this.client = new MistralClient({
      apiKey,
    });

    this.defaultModel = process.env.MISTRAL_MODEL || 'mistral-small-latest';
  }

  async chat(messages: LLMMessage[], options?: LLMChatOptions): Promise<LLMResponse> {
    try {
      // Convert messages format for Mistral API
      const mistralMessages = messages.map((msg) => {
        if (msg.role === 'system') {
          return { role: 'system' as const, content: msg.content };
        } else if (msg.role === 'assistant') {
          return { role: 'assistant' as const, content: msg.content };
        } else {
          return { role: 'user' as const, content: msg.content };
        }
      });

      const response = await this.client.chat.complete({
        model: options?.model || this.defaultModel,
        messages: mistralMessages,
        temperature: options?.temperature ?? 0.7,
        maxTokens: options?.max_tokens ?? 1000,
      });

      const assistantMessage = response.choices[0]?.message?.content || 'Keine Antwort erhalten.';

      return {
        message: assistantMessage,
        usage: {
          prompt_tokens: response.usage?.promptTokens,
          completion_tokens: response.usage?.completionTokens,
          total_tokens: response.usage?.totalTokens,
        },
      };
    } catch (error: any) {
      console.error('Mistral API error:', error);
      throw new Error(`Mistral API Fehler: ${error.message || 'Unbekannter Fehler'}`);
    }
  }
}

