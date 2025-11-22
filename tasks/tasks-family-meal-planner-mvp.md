# Family Meal Planner MVP - Implementation Tasks

Based on the MVP-PRD.md requirements, this document outlines the step-by-step tasks for implementing the Family Meal Planner application.

## Relevant Files

### Backend Files
- `backend/prisma/schema.prisma` - Prisma database schema definition
- `backend/src/server.ts` - Express server entry point
- `backend/src/middleware/auth.ts` - JWT authentication middleware
- `backend/src/middleware/rateLimit.ts` - Rate limiting middleware
- `backend/src/middleware/tenantAccess.ts` - Tenant isolation middleware
- `backend/src/routes/auth.ts` - Authentication routes (email & phone)
- `backend/src/routes/profiles.ts` - User profile routes
- `backend/src/routes/chat.ts` - Chat thread and message routes
- `backend/src/routes/weekPlan.ts` - Week plan routes
- `backend/src/routes/recipes.ts` - Recipe routes
- `backend/src/routes/shoppingList.ts` - Shopping list routes
- `backend/src/services/smsService.ts` - SMS verification service (Twilio)
- `backend/src/services/llm/llmService.ts` - LLM service abstraction layer
- `backend/src/services/llm/providers/openAIProvider.ts` - OpenAI provider implementation
- `backend/src/services/llm/providers/anthropicProvider.ts` - Anthropic provider implementation
- `backend/src/services/llm/prompts/mealPlannerPrompt.ts` - Meal planner prompt builder
- `backend/src/services/llm/prompts/recipePrompt.ts` - Recipe prompt builder
- `backend/src/services/llm/prompts/planningChatPrompt.ts` - Planning chat prompt builder
- `backend/src/services/llm/prompts/chefkochPrompt.ts` - Chefkoch chat prompt builder
- `backend/src/services/weekPlanService.ts` - Week plan generation service
- `backend/src/services/shoppingListService.ts` - Shopping list generation service
- `backend/src/utils/anonymization.ts` - User profile anonymization utilities
- `backend/src/utils/phoneValidation.ts` - Phone number validation utilities
- `backend/src/utils/emailValidation.ts` - Email validation utilities
- `backend/src/utils/weekUtils.ts` - Week date calculation utilities
- `backend/src/validators/weekPlanValidator.ts` - Week plan validation logic
- `backend/src/validators/recipeValidator.ts` - Recipe schema validation
- `backend/.env.example` - Environment variables template
- `backend/package.json` - Backend dependencies
- `backend/tsconfig.json` - TypeScript configuration

### Frontend Files
- `frontend/src/shared/api/authApi.ts` - Authentication API calls
- `frontend/src/shared/api/profileApi.ts` - Profile API calls
- `frontend/src/shared/api/chatApi.ts` - Chat API calls
- `frontend/src/shared/api/weekPlanApi.ts` - Week plan API calls
- `frontend/src/shared/api/recipeApi.ts` - Recipe API calls
- `frontend/src/shared/api/shoppingListApi.ts` - Shopping list API calls
- `frontend/src/shared/hooks/useAuth.ts` - Authentication hook
- `frontend/src/shared/hooks/useProfile.ts` - Profile management hook
- `frontend/src/shared/hooks/useChat.ts` - Chat hooks
- `frontend/src/shared/hooks/useWeekPlan.ts` - Week plan hook
- `frontend/src/shared/hooks/useShoppingList.ts` - Shopping list hook
- `frontend/src/shared/services/anonymization.ts` - Frontend anonymization utilities
- `frontend/src/shared/types/index.ts` - Shared TypeScript types
- `frontend/src/shared/constants/validation.ts` - Validation constants (diet types, allergies, etc.)
- `frontend/src/web/components/Button.tsx` - Reusable button component
- `frontend/src/web/components/Card.tsx` - Reusable card component
- `frontend/src/web/components/ChatInterface.tsx` - Reusable chat interface component
- `frontend/src/web/components/WeekView.tsx` - Week calendar view component
- `frontend/src/web/screens/LoginScreen.tsx` - Login/Register screen
- `frontend/src/web/screens/ProfileScreen.tsx` - User profile screen
- `frontend/src/web/screens/ChatScreen.tsx` - Planning chat screen
- `frontend/src/web/screens/WeekPlanScreen.tsx` - Week plan overview screen
- `frontend/src/web/screens/RecipeScreen.tsx` - Recipe detail screen with Chefkoch chat
- `frontend/src/web/screens/ShoppingListScreen.tsx` - Shopping list screen
- `frontend/src/web/App.tsx` - Main app component with routing
- `frontend/src/index.tsx` - Frontend entry point
- `frontend/package.json` - Frontend dependencies
- `frontend/tsconfig.json` - TypeScript configuration
- `frontend/vite.config.ts` - Vite build configuration

### Test Files
- `backend/src/__tests__/utils/phoneValidation.test.ts` - Phone validation tests
- `backend/src/__tests__/utils/emailValidation.test.ts` - Email validation tests
- `backend/src/__tests__/utils/anonymization.test.ts` - Anonymization tests
- `backend/src/__tests__/services/smsService.test.ts` - SMS service tests
- `backend/src/__tests__/services/weekPlanService.test.ts` - Week plan service tests
- `backend/src/__tests__/integration/auth.test.ts` - Auth flow integration tests
- `backend/src/__tests__/integration/weekPlan.test.ts` - Week plan integration tests
- `frontend/src/__tests__/components/ChatInterface.test.tsx` - Chat component tests
- `frontend/src/__tests__/hooks/useAuth.test.ts` - Auth hook tests

### Notes

- Unit tests should typically be placed alongside the code files they are testing (e.g., `MyComponent.tsx` and `MyComponent.test.tsx` in the same directory).
- Use `npx jest [optional/path/to/test/file]` to run tests. Running without a path executes all tests found by the Jest configuration.
- Backend uses Express.js with TypeScript
- Frontend uses React 18+ with TypeScript, TanStack Query, and Material-UI
- Database uses PostgreSQL with Prisma ORM
- LLM provider abstraction allows switching between OpenAI and Anthropic

## Instructions for Completing Tasks

**IMPORTANT:** As you complete each task, you must check it off in this markdown file by changing `- [ ]` to `- [x]`. This helps track progress and ensures you don't skip any steps.

Example:
- `- [ ] 1.1 Read file` → `- [x] 1.1 Read file` (after completing)

Update the file after completing each sub-task, not just after completing an entire parent task.

## Tasks

- [ ] 0.0 Create feature branch
  - [ ] 0.1 Create and checkout a new branch for this feature (e.g., `git checkout -b feature/family-meal-planner-mvp`)

- [ ] 1.0 Project Setup & Code Organization
  - [ ] 1.1 Initialize backend project with TypeScript, Express.js, and necessary dependencies
  - [ ] 1.2 Initialize frontend project with React, TypeScript, Vite, TanStack Query, and Material-UI
  - [ ] 1.3 Create project directory structure following PRD Phase 0 specifications (`src/shared/`, `src/web/`)
  - [ ] 1.4 Set up shared code structure (api/, hooks/, services/, utils/, types/, constants/)
  - [ ] 1.5 Configure TypeScript paths for shared imports (`@/shared/*`, `@/web/*`)
  - [ ] 1.6 Set up environment variable management (.env.example files)
  - [ ] 1.7 Configure ESLint and Prettier for code consistency
  - [ ] 1.8 Set up Git repository with .gitignore for Node.js/TypeScript projects
  - [ ] 1.9 Create README.md with project overview and setup instructions

- [ ] 2.0 Database Schema & Multi-Tenant Foundation
  - [ ] 2.1 Install and configure Prisma (`npx prisma init`)
  - [ ] 2.2 Create Prisma schema file with all models (Tenant, User, UserProfile, SMSVerificationCode, WeekPlan, PlannedMeal, MealAlternative, Recipe, ShoppingList, ShoppingListItem, ChatThread, ChatMessage)
  - [ ] 2.3 Define all relationships and foreign keys with CASCADE delete where appropriate
  - [ ] 2.4 Add all required indexes for performance (tenant_id, email, phone_number, etc.)
  - [ ] 2.5 Configure JSONB fields for ingredients, instructions, and context_data
  - [ ] 2.6 Create initial migration (`npx prisma migrate dev --name init`)
  - [ ] 2.7 Generate Prisma Client (`npx prisma generate`)
  - [ ] 2.8 Set up database connection pool configuration
  - [ ] 2.9 Create seed script for development data (optional test tenant/user)
  - [ ] 2.10 Test database connection and verify schema

- [ ] 3.0 Authentication System (Email & Phone)
  - [ ] 3.1 Install authentication dependencies (jsonwebtoken, bcrypt/argon2, twilio)
  - [ ] 3.2 Create JWT token generation and verification utilities
  - [ ] 3.3 Implement email validation utility (`validateEmail`, `normalizeEmail`, `maskEmail`)
  - [ ] 3.4 Implement phone validation utility (`validatePhoneNumber`, `formatPhoneNumber`, `maskPhoneNumber`)
  - [ ] 3.5 Create SMS service (`sendVerificationCode`, `generateVerificationCode`)
  - [ ] 3.6 Implement password hashing utilities (bcrypt with cost factor 12)
  - [ ] 3.7 Create authentication middleware (`authenticateToken`)
  - [ ] 3.8 Create tenant access middleware (`checkTenantAccess`)
  - [ ] 3.9 Implement email/password registration endpoint (`POST /api/auth/register`)
  - [ ] 3.10 Implement email/password login endpoint (`POST /api/auth/login`)
  - [ ] 3.11 Implement SMS code request endpoint (`POST /api/auth/request-code`)
  - [ ] 3.12 Implement SMS code verification endpoint (`POST /api/auth/verify-code`)
  - [ ] 3.13 Implement current user endpoint (`GET /api/auth/me`)
  - [ ] 3.14 Implement account linking endpoint (`POST /api/auth/link-account`) - optional
  - [ ] 3.15 Implement rate limiting middleware for auth endpoints (SMS, login attempts)
  - [ ] 3.16 Add input validation and error handling for all auth endpoints
  - [ ] 3.17 Create frontend auth API client (`authApi.ts`)
  - [ ] 3.18 Create frontend auth hook (`useAuth.ts`) with TanStack Query
  - [ ] 3.19 Implement login/register screen with tab switcher (Email/Phone)
  - [ ] 3.20 Implement email/password form with validation
  - [ ] 3.21 Implement phone number input with country code picker
  - [ ] 3.22 Implement SMS code input screen with auto-focus
  - [ ] 3.23 Implement token storage (secure cookie or localStorage with HttpOnly consideration)
  - [ ] 3.24 Add auto-logout on 401 responses
  - [ ] 3.25 Test complete auth flows (email registration → login, phone registration → login)

- [ ] 4.0 User Profile Management
  - [ ] 4.1 Create profile API routes (`GET /api/profiles/me`, `PATCH /api/profiles/me`, `GET /api/profiles`)
  - [ ] 4.2 Implement profile anonymization utility (`anonymizeProfile`)
  - [ ] 4.3 Add validation for diet types, allergies, and other profile fields
  - [ ] 4.4 Create profile constants file (DIET_TYPES, ALLERGIES, GOALS arrays)
  - [ ] 4.5 Implement tenant profile retrieval with anonymization
  - [ ] 4.6 Create frontend profile API client (`profileApi.ts`)
  - [ ] 4.7 Create frontend profile hook (`useProfile.ts`)
  - [ ] 4.8 Design profile overview screen (card layout, mobile-first)
  - [ ] 4.9 Implement profile edit screen with sections (diet type, allergies, health restrictions, dislikes, goals)
  - [ ] 4.10 Add multi-select component for allergies
  - [ ] 4.11 Add tag input component for dislikes
  - [ ] 4.12 Implement profile save functionality
  - [ ] 4.13 Add visual indicators (badges, chips) for profile attributes
  - [ ] 4.14 Test profile creation and updates

- [ ] 5.0 Multi-Chat System (Planning & Chefkoch)
  - [ ] 5.1 Create chat thread API routes (`GET /api/chat/threads`, `POST /api/chat/threads`, `GET /api/chat/threads/:id`, `PATCH /api/chat/threads/:id`, `DELETE /api/chat/threads/:id`)
  - [ ] 5.2 Create chat message API routes (`POST /api/chat/threads/:id/messages`, `GET /api/chat/threads/:id/messages`, `GET /api/chat/threads/:id/messages/latest`)
  - [ ] 5.3 Implement chat thread creation with context_data support
  - [ ] 5.4 Implement message pagination (limit/offset)
  - [ ] 5.5 Create frontend chat API client (`chatApi.ts`)
  - [ ] 5.6 Create frontend chat hooks (`useChatThreads`, `useChatMessages`, `useSendMessage`)
  - [ ] 5.7 Implement reusable ChatInterface component (mobile-first design)
  - [ ] 5.8 Add message bubble styling (user messages right, assistant left)
  - [ ] 5.9 Implement auto-scroll to bottom on new messages
  - [ ] 5.10 Add loading indicator during LLM responses
  - [ ] 5.11 Implement chat thread list screen
  - [ ] 5.12 Add thread creation modal/dialog
  - [ ] 5.13 Implement infinite scroll for chat history (TanStack Query useInfiniteQuery)
  - [ ] 5.14 Add virtual scrolling for performance (if >50 messages)
  - [ ] 5.15 Test chat thread creation and message sending

- [ ] 6.0 LLM Service Integration
  - [ ] 6.1 Create LLM service abstraction interface (`LLMProvider`)
  - [ ] 6.2 Implement OpenAI provider (`OpenAIProvider`)
  - [ ] 6.3 Implement Anthropic provider (`AnthropicProvider`) - optional
  - [ ] 6.4 Create LLM service factory for provider switching
  - [ ] 6.5 Implement streaming support for LLM responses (AsyncGenerator)
  - [ ] 6.6 Create meal planner prompt builder (`buildMealPlannerPrompt`)
  - [ ] 6.7 Create recipe prompt builder (`buildRecipePrompt`)
  - [ ] 6.8 Create planning chat prompt builder (`buildPlanningChatPrompt`)
  - [ ] 6.9 Create chefkoch prompt builder (`buildChefkochPrompt`)
  - [ ] 6.10 Implement JSON response parsing with error handling
  - [ ] 6.11 Add retry logic with exponential backoff for rate limits
  - [ ] 6.12 Implement timeout handling (30 seconds)
  - [ ] 6.13 Create LLM mock mode for development/testing
  - [ ] 6.14 Add environment variable configuration for LLM provider selection
  - [ ] 6.15 Test LLM service with mock responses

- [ ] 7.0 Meal Planning & Week Calendar
  - [ ] 7.1 Create week plan API routes (`GET /api/week-plan`, `POST /api/week-plan/generate`)
  - [ ] 7.2 Implement week plan generation service (`generateWeekPlan`)
  - [ ] 7.3 Implement profile loading and anonymization for meal planning
  - [ ] 7.4 Implement chat history loading for meal planning context
  - [ ] 7.5 Create week plan validation logic (`validateWeekPlan`)
  - [ ] 7.6 Implement hard constraint checking (allergies, health restrictions)
  - [ ] 7.7 Implement alternative meal generation for health restrictions
  - [ ] 7.8 Implement week plan saving to database (recipes, planned meals, alternatives)
  - [ ] 7.9 Create week date utilities (`getMondayOfWeek`, `validateWeekStartDate`)
  - [ ] 7.10 Create frontend week plan API client (`weekPlanApi.ts`)
  - [ ] 7.11 Create frontend week plan hook (`useWeekPlan`, `useGenerateWeekPlan`)
  - [ ] 7.12 Implement WeekView component with horizontal scrolling/swiping
  - [ ] 7.13 Add day card component with meal display
  - [ ] 7.14 Implement swipe gestures for day navigation (`react-swipeable`)
  - [ ] 7.15 Add status indicators (green/yellow/red) for plan completeness
  - [ ] 7.16 Implement week plan screen with "Generate Plan" button
  - [ ] 7.17 Add loading state during plan generation
  - [ ] 7.18 Implement error handling and retry for failed generations
  - [ ] 7.19 Test week plan generation with various profile combinations

- [ ] 8.0 Recipe Management & Chefkoch Chat
  - [ ] 8.1 Create recipe API routes (`GET /api/recipes/:id`, `GET /api/recipes/:id/chat-thread`)
  - [ ] 8.2 Implement recipe validation (`validateRecipeData`)
  - [ ] 8.3 Create recipe schema validator (ingredients, instructions structure)
  - [ ] 8.4 Implement recipe chat thread auto-creation
  - [ ] 8.5 Integrate Chefkoch agent with recipe context
  - [ ] 8.6 Create frontend recipe API client (`recipeApi.ts`)
  - [ ] 8.7 Create frontend recipe hook (`useRecipe`, `useRecipeChatThread`)
  - [ ] 8.8 Design recipe detail screen (mobile-first)
  - [ ] 8.9 Implement recipe header with title and meta info (time, difficulty, servings)
  - [ ] 8.10 Implement ingredients list display
  - [ ] 8.11 Implement instructions list with step numbers
  - [ ] 8.12 Add alternative meal display section (if applicable)
  - [ ] 8.13 Integrate Chefkoch chat interface in recipe screen
  - [ ] 8.14 Implement collapsible chat section (default collapsed)
  - [ ] 8.15 Add fullscreen chat mode toggle
  - [ ] 8.16 Test recipe display and Chefkoch chat functionality

- [ ] 9.0 Shopping List Generation & Management
  - [ ] 9.1 Create shopping list API routes (`POST /api/shopping-list/generate`, `GET /api/shopping-list`, `PATCH /api/shopping-list/items/:id`, `POST /api/shopping-list/items`, `DELETE /api/shopping-list/items/:id`)
  - [ ] 9.2 Implement shopping list generation service (`generateShoppingList`)
  - [ ] 9.3 Implement ingredient consolidation logic (sum amounts, convert units)
  - [ ] 9.4 Implement ingredient categorization (`categorizeIngredient`)
  - [ ] 9.5 Create shopping list constants (SHOPPING_CATEGORIES)
  - [ ] 9.6 Implement amount consolidation utility (`consolidateAmount`)
  - [ ] 9.7 Create frontend shopping list API client (`shoppingListApi.ts`)
  - [ ] 9.8 Create frontend shopping list hook (`useShoppingList`, `useToggleItem`, `useAddItem`, `useDeleteItem`)
  - [ ] 9.9 Implement optimistic updates for item toggling
  - [ ] 9.10 Design shopping list screen (mobile-first)
  - [ ] 9.11 Implement category sections with collapsible groups
  - [ ] 9.12 Add checkbox functionality for items
  - [ ] 9.13 Implement item editing (long-press → context menu)
  - [ ] 9.14 Add floating action button for manual item addition
  - [ ] 9.15 Implement item addition modal/form
  - [ ] 9.16 Add live sync (polling every 5 seconds or WebSocket)
  - [ ] 9.17 Display "checked by [user]" indicators
  - [ ] 9.18 Test shopping list generation and item management

- [ ] 10.0 Frontend UI Implementation (Mobile-First)
  - [ ] 10.1 Set up Material-UI theme with custom colors (PRD Section 18.1)
  - [ ] 10.2 Configure typography (Inter font, sizes from PRD)
  - [ ] 10.3 Create design tokens/CSS variables (colors, spacing, shadows)
  - [ ] 10.4 Implement reusable Button component with variants
  - [ ] 10.5 Implement reusable Card component
  - [ ] 10.6 Implement Badge/Tag component for profile attributes
  - [ ] 10.7 Implement Input component with validation styling
  - [ ] 10.8 Implement Modal/Dialog component
  - [ ] 10.9 Implement Loading Spinner component
  - [ ] 10.10 Implement Toast Notification component
  - [ ] 10.11 Set up React Router with route definitions
  - [ ] 10.12 Implement protected route wrapper (requires auth)
  - [ ] 10.13 Create navigation structure (bottom nav or drawer)
  - [ ] 10.14 Implement responsive layout system
  - [ ] 10.15 Add touch-friendly targets (min 44x44px)
  - [ ] 10.16 Test mobile responsiveness on various screen sizes

- [ ] 11.0 Security, Performance & Polish
  - [ ] 11.1 Implement HTTPS enforcement (TLS 1.3)
  - [ ] 11.2 Add comprehensive rate limiting (API, LLM, SMS endpoints)
  - [ ] 11.3 Implement input sanitization (XSS protection)
  - [ ] 11.4 Add SQL injection protection (parameterized queries via Prisma)
  - [ ] 11.5 Implement CSRF protection (token-based)
  - [ ] 11.6 Add data masking in logs (phone numbers, emails)
  - [ ] 11.7 Configure CORS properly for production
  - [ ] 11.8 Implement TanStack Query caching strategy (staleTime configuration)
  - [ ] 11.9 Add code splitting with React.lazy for routes
  - [ ] 11.10 Implement image optimization (lazy loading, WebP)
  - [ ] 11.11 Add bundle size optimization (tree shaking, unused dependency removal)
  - [ ] 11.12 Implement error boundaries for React components
  - [ ] 11.13 Add user-friendly error messages (no technical details exposed)
  - [ ] 11.14 Implement offline detection and messaging
  - [ ] 11.15 Add retry logic for failed API calls
  - [ ] 11.16 Optimize database queries (add missing indexes if needed)
  - [ ] 11.17 Implement connection pooling for database
  - [ ] 11.18 Add Redis caching for static data (optional)
  - [ ] 11.19 Test performance metrics (FCP < 1s, TTI < 2s, LCP < 2.5s)

- [ ] 12.0 Testing & Documentation
  - [ ] 12.1 Set up Jest and React Testing Library
  - [ ] 12.2 Write unit tests for validation utilities (phone, email, anonymization)
  - [ ] 12.3 Write unit tests for shopping list consolidation logic
  - [ ] 12.4 Write unit tests for week plan validation
  - [ ] 12.5 Write integration tests for auth flow (register → login)
  - [ ] 12.6 Write integration tests for week plan generation
  - [ ] 12.7 Write component tests for ChatInterface
  - [ ] 12.8 Write hook tests for useAuth, useProfile
  - [ ] 12.9 Set up E2E testing framework (Playwright or Cypress)
  - [ ] 12.10 Write E2E test for complete user journey (register → profile → generate plan → view recipe)
  - [ ] 12.11 Add code comments for complex business logic
  - [ ] 12.12 Update API documentation with endpoint descriptions
  - [ ] 12.13 Create developer setup guide in README
  - [ ] 12.14 Document environment variables and configuration
  - [ ] 12.15 Add troubleshooting section to README
  - [ ] 12.16 Achieve minimum 80% code coverage for critical paths
  - [ ] 12.17 Set up CI/CD pipeline (GitHub Actions) for automated testing
