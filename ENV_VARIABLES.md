# Environment Variables Guide

This project has two `.env` files - one for the backend and one for the frontend.

## Backend `.env` File
**Location:** `backend/.env`

**Purpose:** Server-side configuration, API keys, database connections

### Required Variables

```bash
# Database
DATABASE_URL=postgresql://postgres:password@localhost:54322/familymealplanner

# JWT Authentication
JWT_SECRET=your-super-secret-jwt-key-min-32-chars-change-in-production-12345
JWT_EXPIRES_IN=30d

# Server Configuration
API_PORT=3000
NODE_ENV=development
CORS_ORIGIN=http://localhost:3001

# LLM Provider Configuration
LLM_PROVIDER=mock  # Options: mock, openai, anthropic, mistral
LLM_MOCK_MODE=true  # Set to false to use real LLM providers

# OpenAI Configuration (if using OpenAI)
OPENAI_API_KEY=your-openai-api-key-here
OPENAI_MODEL=gpt-4o-mini  # Optional
OPENAI_ASSISTANT_ID=asst_xxxxxxxxxxxxx  # Required if using Assistant API
OPENAI_USE_ASSISTANTS=false  # Set to true to use Assistant API

# Anthropic Configuration (if using Anthropic)
ANTHROPIC_API_KEY=your-anthropic-api-key-here
ANTHROPIC_MODEL=claude-3-haiku-20240307  # Optional

# Mistral AI Configuration (if using Mistral)
MISTRAL_API_KEY=your-mistral-api-key-here
MISTRAL_MODEL=mistral-small-latest  # Optional

# Twilio Configuration (for SMS authentication - future)
TWILIO_ACCOUNT_SID=your-twilio-account-sid
TWILIO_AUTH_TOKEN=your-twilio-auth-token
TWILIO_PHONE_NUMBER=+1234567890

# AWS SNS Configuration (alternative SMS provider - future)
AWS_ACCESS_KEY_ID=your-aws-access-key
AWS_SECRET_ACCESS_KEY=your-aws-secret-key
AWS_REGION=us-east-1
```

## Frontend `.env` File
**Location:** `frontend/.env`

**Purpose:** Client-side configuration, API endpoints

### Required Variables

```bash
# API Base URL
VITE_API_BASE_URL=http://localhost:3000/api

# Optional: Feature flags, public API keys, etc.
# VITE_SOME_PUBLIC_KEY=public-key-value
```

## Quick Reference

| Variable | Location | Purpose |
|----------|----------|---------|
| `LLM_PROVIDER` | `backend/.env` | Which LLM provider to use |
| `OPENAI_API_KEY` | `backend/.env` | OpenAI API key |
| `OPENAI_ASSISTANT_ID` | `backend/.env` | OpenAI Assistant ID (if using Assistant API) |
| `ANTHROPIC_API_KEY` | `backend/.env` | Anthropic API key |
| `MISTRAL_API_KEY` | `backend/.env` | Mistral AI API key |
| `DATABASE_URL` | `backend/.env` | PostgreSQL connection string |
| `JWT_SECRET` | `backend/.env` | JWT signing secret |
| `VITE_API_BASE_URL` | `frontend/.env` | Backend API URL for frontend |

## Important Notes

1. **Never commit `.env` files** - They contain sensitive information
2. **Backend `.env`** contains all API keys and secrets - keep it secure
3. **Frontend `.env`** only contains public configuration - values are exposed to the browser
4. **LLM configuration** always goes in `backend/.env` because the LLM service runs on the server
5. Use `.env.example` files as templates (if they exist)

## Setup Checklist

- [ ] Copy `backend/.env.example` to `backend/.env` (if exists)
- [ ] Copy `frontend/.env.example` to `frontend/.env` (if exists)
- [ ] Add database connection string to `backend/.env`
- [ ] Add JWT secret to `backend/.env`
- [ ] Add LLM provider configuration to `backend/.env`
- [ ] Add API keys to `backend/.env` (if using real LLM providers)
- [ ] Verify `frontend/.env` has correct API base URL

