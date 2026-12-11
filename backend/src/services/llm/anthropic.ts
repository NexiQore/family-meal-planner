// Anthropic Claude LLM Service

// Dynamic import to avoid errors if package not installed
let Anthropic: any;
try {
  Anthropic = require('@anthropic-ai/sdk');
} catch (e) {
  // Will be handled in constructor
}
import { LLMService, LLMMessage, LLMResponse, LLMChatOptions } from './types';

export class AnthropicLLMService implements LLMService {
  private client: any;
  private defaultModel: string;

  constructor() {
    if (!Anthropic) {
      throw new Error('@anthropic-ai/sdk package is not installed');
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      throw new Error('ANTHROPIC_API_KEY environment variable is required');
    }

    this.client = new Anthropic({
      apiKey,
    });

    this.defaultModel = process.env.ANTHROPIC_MODEL || 'claude-3-haiku-20240307';
  }

  async chat(messages: LLMMessage[], options?: LLMChatOptions): Promise<LLMResponse> {
    try {
      // Anthropic requires system message to be separate
      const systemMessage = messages.find((m) => m.role === 'system');
      const conversationMessages = messages.filter((m) => m.role !== 'system');

      const response = await this.client.messages.create({
        model: options?.model || this.defaultModel,
        max_tokens: options?.max_tokens ?? 1000,
        temperature: options?.temperature ?? 0.7,
        system: systemMessage?.content || '',
        messages: conversationMessages.map((msg) => ({
          role: msg.role === 'assistant' ? 'assistant' : 'user',
          content: msg.content,
        })),
      });

      const assistantMessage =
        response.content.find((block: any) => block.type === 'text')?.type === 'text'
          ? (response.content.find((block: any) => block.type === 'text') as any).text
          : 'Keine Antwort erhalten.';

      return {
        message: assistantMessage,
        usage: {
          prompt_tokens: response.usage.input_tokens,
          completion_tokens: response.usage.output_tokens,
          total_tokens: response.usage.input_tokens + response.usage.output_tokens,
        },
      };
    } catch (error: any) {
      console.error('Anthropic API error:', error);
      throw new Error(`Anthropic API Fehler: ${error.message || 'Unbekannter Fehler'}`);
    }
  }
}
