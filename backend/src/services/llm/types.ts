// LLM Service Types

export interface LLMMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface LLMResponse {
  message: string;
  usage?: {
    prompt_tokens?: number;
    completion_tokens?: number;
    total_tokens?: number;
  };
}

export interface LLMService {
  chat(messages: LLMMessage[], options?: LLMChatOptions): Promise<LLMResponse>;
}

export interface LLMChatOptions {
  temperature?: number;
  max_tokens?: number;
  model?: string;
  chat_type?: string; // For OpenAI Assistant API: 'planning', 'chefkoch', 'shopping', 'custom'
}

export type LLMProvider = 'openai' | 'anthropic' | 'mistral' | 'mock';

