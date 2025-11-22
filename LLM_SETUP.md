# LLM Service Setup Guide

The Family Meal Planner supports multiple LLM providers for AI-powered meal planning assistance.

## Supported Providers

1. **Mock Mode** (Default) - For development/testing without API keys
2. **OpenAI** - GPT-4, GPT-3.5, GPT-4o-mini
3. **Anthropic** - Claude 3 (Haiku, Sonnet, Opus)
4. **Mistral AI** - Mistral Small, Medium, Large

## Configuration

Set the following environment variables in `backend/.env`:

### Provider Selection

```bash
# Choose provider: 'mock', 'openai', 'anthropic', or 'mistral'
LLM_PROVIDER=mock

# Enable mock mode (overrides provider selection)
LLM_MOCK_MODE=true
```

### OpenAI Configuration

**Option 1: Chat Completions API (Standard)**
```bash
LLM_PROVIDER=openai
OPENAI_API_KEY=your-openai-api-key-here
OPENAI_MODEL=gpt-4o-mini  # Optional, defaults to gpt-4o-mini
OPENAI_USE_ASSISTANTS=false  # Optional, defaults to false
```

**Option 2: Assistant API (Recommended for complex workflows)**
```bash
LLM_PROVIDER=openai
OPENAI_API_KEY=your-openai-api-key-here
OPENAI_ASSISTANT_ID=asst_xxxxxxxxxxxxx  # Required for Assistant API
OPENAI_USE_ASSISTANTS=true  # Enable Assistant API
```

**Creating an OpenAI Assistant:**
1. Visit https://platform.openai.com/assistants
2. Click "Create" to create a new assistant
3. Configure the assistant:
   - Name: "Family Meal Planner Assistant"
   - Instructions: "You are a helpful assistant for meal planning..."
   - Model: Choose GPT-4 or GPT-3.5
   - Tools: Enable Code Interpreter or Function Calling if needed
4. Copy the Assistant ID (starts with `asst_`)
5. Add it to your `.env` file as `OPENAI_ASSISTANT_ID`

### Anthropic Configuration

```bash
LLM_PROVIDER=anthropic
ANTHROPIC_API_KEY=your-anthropic-api-key-here
ANTHROPIC_MODEL=claude-3-haiku-20240307  # Optional, defaults to claude-3-haiku-20240307
```

### Mistral AI Configuration

```bash
LLM_PROVIDER=mistral
MISTRAL_API_KEY=your-mistral-api-key-here
MISTRAL_MODEL=mistral-small-latest  # Optional, defaults to mistral-small-latest
```

## Getting API Keys

### OpenAI
1. Visit https://platform.openai.com/
2. Sign up or log in
3. Go to API Keys section
4. Create a new API key

### Anthropic
1. Visit https://console.anthropic.com/
2. Sign up or log in
3. Go to API Keys section
4. Create a new API key

### Mistral AI
1. Visit https://console.mistral.ai/
2. Sign up or log in
3. Go to API Keys section
4. Create a new API key

## Testing

The system automatically falls back to Mock mode if:
- No API key is provided
- The selected provider fails to initialize
- `LLM_MOCK_MODE=true` is set

Mock mode provides simple keyword-based responses for testing the chat interface without API costs.

## Usage in Code

The LLM service is automatically initialized when the server starts. The chat endpoint (`POST /api/chat/threads/:id/messages`) uses the configured provider to generate AI responses.

## Prompt Engineering

The system includes specialized prompts for:
- **Planning Chat**: Meal planning assistance with family profile context
- **Chefkoch Chat**: Recipe suggestions and cooking help

Profiles are automatically anonymized (removing PII) before being sent to the LLM.

