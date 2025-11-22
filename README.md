# Family Meal Planner - MVP

A mobile-first application for families and households to automate weekly meal planning with AI support.

## 🎯 Project Overview

The **Family Meal Planner** is a multi-tenant system that helps families plan their weekly meals automatically, considering individual member profiles, dietary restrictions, and preferences. The app features AI-powered meal planning, recipe management, shopping list generation, and interactive chat assistants.

## 🏗️ Architecture

- **Backend**: Node.js + TypeScript + Express.js + PostgreSQL + Prisma
- **Frontend**: React 18+ + TypeScript + TanStack Query + Material-UI
- **LLM**: OpenAI GPT-4 / Anthropic Claude (provider abstraction)
- **SMS**: Twilio (for phone authentication)
- **Database**: PostgreSQL with Prisma ORM

## 📁 Project Structure

```
family-meal-planner/
├── backend/              # Backend API server
│   ├── src/
│   │   ├── routes/       # API route handlers
│   │   ├── services/    # Business logic
│   │   ├── middleware/  # Express middleware
│   │   ├── utils/       # Utility functions
│   │   └── validators/ # Input validation
│   ├── prisma/          # Prisma schema and migrations
│   └── package.json
├── frontend/            # Frontend React application
│   ├── src/
│   │   ├── shared/      # Shared code (reusable for Web & Native)
│   │   │   ├── api/     # API clients
│   │   │   ├── hooks/   # Custom hooks
│   │   │   ├── services/# Business logic
│   │   │   ├── utils/   # Utilities
│   │   │   └── types/   # TypeScript types
│   │   └── web/         # Web-specific code
│   │       ├── components/
│   │       └── screens/
│   └── package.json
├── PRDs/                # Product Requirements Documents
├── tasks/               # Implementation task lists
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn
- PostgreSQL 14+
- Redis (optional, for caching)
- Git

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/NexiQore/family-meal-planner.git
   cd family-meal-planner
   ```

2. **Set up Backend:**
   ```bash
   cd backend
   npm install
   cp .env.example .env
   # Edit .env with your configuration
   npx prisma migrate dev
   npx prisma generate
   ```

3. **Set up Frontend:**
   ```bash
   cd ../frontend
   npm install
   cp .env.example .env
   # Edit .env with your API URL
   ```

4. **Run Development Servers:**
   ```bash
   # Backend (from backend/)
   npm run dev

   # Frontend (from frontend/)
   npm run dev
   ```

## 📋 Development Tasks

See [tasks/tasks-family-meal-planner-mvp.md](./tasks/tasks-family-meal-planner-mvp.md) for detailed implementation tasks.

## 🔐 Environment Variables

### Backend (.env)
```bash
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/familymealplanner

# JWT
JWT_SECRET=your-super-secret-jwt-key-min-32-chars
JWT_EXPIRES_IN=30d

# SMS (Twilio)
TWILIO_ACCOUNT_SID=AC...
TWILIO_AUTH_TOKEN=...
TWILIO_PHONE_NUMBER=+491234567890

# LLM
LLM_PROVIDER=openai
LLM_API_KEY=sk-...
LLM_MODEL=gpt-4

# API
API_PORT=3000
NODE_ENV=development
CORS_ORIGIN=http://localhost:3001

# Redis (optional)
REDIS_URL=redis://localhost:6379
```

### Frontend (.env)
```bash
VITE_API_BASE_URL=http://localhost:3000/api
```

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test

# E2E tests
npm run test:e2e
```

## 📚 Documentation

- [MVP PRD](./PRDs/MVP/MVP-PRD.md) - Complete product requirements document
- [Task List](./tasks/tasks-family-meal-planner-mvp.md) - Implementation tasks

## 🤝 Contributing

1. Create a feature branch (`git checkout -b feature/amazing-feature`)
2. Commit your changes (`git commit -m 'Add some amazing feature'`)
3. Push to the branch (`git push origin feature/amazing-feature`)
4. Open a Pull Request

## 📄 License

[Add license information]

## 🔗 Links

- **Repository**: https://github.com/NexiQore/family-meal-planner.git
- **PRD**: [MVP-PRD.md](./PRDs/MVP/MVP-PRD.md)

