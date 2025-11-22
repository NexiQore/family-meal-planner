// LLM Service Factory

import { LLMService, LLMProvider } from './types';
import { MockLLMService } from './mock';
import { OpenAILLMService } from './openai';
import { AnthropicLLMService } from './anthropic';
import { MistralLLMService } from './mistral';

let llmServiceInstance: LLMService | null = null;

export function getLLMService(): LLMService {
  if (llmServiceInstance) {
    return llmServiceInstance;
  }

  const provider = (process.env.LLM_PROVIDER || 'mock') as LLMProvider;
  const mockMode = process.env.LLM_MOCK_MODE === 'true';

  if (mockMode || provider === 'mock') {
    console.log('🤖 Using Mock LLM Service');
    llmServiceInstance = new MockLLMService();
    return llmServiceInstance;
  }

  switch (provider) {
    case 'openai':
      console.log('🤖 Using OpenAI LLM Service');
      try {
        llmServiceInstance = new OpenAILLMService();
        return llmServiceInstance;
      } catch (error) {
        console.error('Failed to initialize OpenAI service:', error);
        console.log('Falling back to Mock LLM Service');
        llmServiceInstance = new MockLLMService();
        return llmServiceInstance;
      }

    case 'anthropic':
      console.log('🤖 Using Anthropic LLM Service');
      try {
        llmServiceInstance = new AnthropicLLMService();
        return llmServiceInstance;
      } catch (error) {
        console.error('Failed to initialize Anthropic service:', error);
        console.log('Falling back to Mock LLM Service');
        llmServiceInstance = new MockLLMService();
        return llmServiceInstance;
      }

    case 'mistral':
      console.log('🤖 Using Mistral AI LLM Service');
      try {
        llmServiceInstance = new MistralLLMService();
        return llmServiceInstance;
      } catch (error) {
        console.error('Failed to initialize Mistral service:', error);
        console.log('Falling back to Mock LLM Service');
        llmServiceInstance = new MockLLMService();
        return llmServiceInstance;
      }

    default:
      console.log('🤖 Using Mock LLM Service (default)');
      llmServiceInstance = new MockLLMService();
      return llmServiceInstance;
  }
}

