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
  private assistantId: string | null;
  private useAssistants: boolean;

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
    this.assistantId = process.env.OPENAI_ASSISTANT_ID || null;
    this.useAssistants = process.env.OPENAI_USE_ASSISTANTS === 'true' && !!this.assistantId;

    if (this.useAssistants) {
      console.log(`🤖 OpenAI Assistant API enabled with Assistant ID: ${this.assistantId}`);
    } else {
      console.log(`🤖 OpenAI Chat Completions API enabled with model: ${this.defaultModel}`);
    }
  }

  async chat(messages: LLMMessage[], options?: LLMChatOptions): Promise<LLMResponse> {
    try {
      if (this.useAssistants && this.assistantId) {
        return await this.chatWithAssistant(messages, options);
      } else {
        return await this.chatWithCompletions(messages, options);
      }
    } catch (error: any) {
      console.error('OpenAI API error:', error);
      throw new Error(`OpenAI API Fehler: ${error.message || 'Unbekannter Fehler'}`);
    }
  }

  private async chatWithCompletions(messages: LLMMessage[], options?: LLMChatOptions): Promise<LLMResponse> {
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
  }

  private async chatWithAssistant(messages: LLMMessage[], options?: LLMChatOptions): Promise<LLMResponse> {
    if (!this.assistantId) {
      throw new Error('OpenAI Assistant ID is required but not configured');
    }

    // Extract system message and user messages
    const systemMessage = messages.find((m) => m.role === 'system');
    const conversationMessages = messages.filter((m) => m.role !== 'system');

    // Create a thread for this conversation
    const thread = await this.client.beta.threads.create({
      messages: conversationMessages.map((msg) => ({
        role: msg.role === 'assistant' ? 'assistant' : 'user',
        content: msg.content,
      })),
    });

    // Run the assistant
    const run = await this.client.beta.threads.runs.create(thread.id, {
      assistant_id: this.assistantId,
      additional_instructions: systemMessage?.content,
    });

    // Wait for the run to complete
    let runStatus = await this.client.beta.threads.runs.retrieve(thread.id, run.id);
    let attempts = 0;
    const maxAttempts = 60; // 60 seconds max wait

    while (runStatus.status === 'queued' || runStatus.status === 'in_progress') {
      if (attempts >= maxAttempts) {
        throw new Error('OpenAI Assistant run timed out');
      }
      await new Promise((resolve) => setTimeout(resolve, 1000)); // Wait 1 second
      runStatus = await this.client.beta.threads.runs.retrieve(thread.id, run.id);
      attempts++;
    }

    if (runStatus.status === 'failed') {
      throw new Error(`OpenAI Assistant run failed: ${runStatus.last_error?.message || 'Unknown error'}`);
    }

    // Retrieve the messages from the thread
    const threadMessages = await this.client.beta.threads.messages.list(thread.id, {
      limit: 1,
      order: 'desc',
    });

    const assistantMessage = threadMessages.data[0]?.content[0]?.text?.value || 'Keine Antwort erhalten.';

    // Get usage from run if available
    const usage = runStatus.usage;

    return {
      message: assistantMessage,
      usage: usage
        ? {
            prompt_tokens: usage.prompt_tokens,
            completion_tokens: usage.completion_tokens,
            total_tokens: usage.total_tokens,
          }
        : undefined,
    };
  }
}

