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
}

export type LLMProvider = 'openai' | 'anthropic' | 'mistral' | 'mock';

