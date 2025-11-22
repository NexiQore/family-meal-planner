# Quick Start Guide

## ✅ What's Implemented

- ✅ Database schema (Prisma) with all models
- ✅ Backend authentication (email/password registration & login)
- ✅ Frontend login/register screen with Material-UI
- ✅ Protected routes and dashboard
- ✅ JWT token authentication
- ✅ User session management

## 🚀 Quick Start (5 minutes)

### 1. Database Setup

```bash
# Create PostgreSQL database
createdb familymealplanner

# Or using Docker:
docker run -d --name postgres-fmp \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=familymealplanner \
  -p 5432:5432 \
  postgres:14
```

### 2. Configure Environment

Edit `backend/.env`:
```bash
DATABASE_URL=postgresql://postgres:password@localhost:5432/familymealplanner
JWT_SECRET=your-super-secret-jwt-key-min-32-chars-change-in-production
```

### 3. Run Database Migrations

```bash
cd backend
npx prisma migrate dev --name init
```

### 4. Start Backend Server

```bash
cd backend
npm run dev
```

Backend runs on http://localhost:3000

### 5. Start Frontend (new terminal)

```bash
cd frontend
npm run dev
```

Frontend runs on http://localhost:3001

### 6. Test the Application

1. Open http://localhost:3001 in your browser
2. Click "Registrieren" tab
3. Fill in:
   - Email: `test@example.com`
   - Password: `test1234` (min 8 chars)
   - Name: `Test User`
   - Familienname: `Test Family`
4. Click "Registrieren"
5. You should be redirected to the dashboard! 🎉

## 🧪 Test Login

After registration, you can test login:
1. Click "Abmelden" on dashboard
2. Use the same email/password to login
3. You should see the dashboard again

## 📁 Project Structure

```
backend/
  src/
    routes/auth.ts          # Auth endpoints
    middleware/auth.ts      # JWT middleware
    utils/                  # Utilities (jwt, password, email, etc.)
  prisma/
    schema.prisma           # Database schema

frontend/
  src/
    shared/
      api/authApi.ts        # API client
      hooks/useAuth.ts      # Auth hook
    web/
      screens/
        LoginScreen.tsx     # Login/Register UI
        DashboardScreen.tsx # Dashboard UI
      App.tsx               # Router setup
```

## 🔍 What to Test

- ✅ User registration creates tenant and user
- ✅ Login generates JWT token
- ✅ Token is stored in localStorage
- ✅ Protected routes redirect to login if not authenticated
- ✅ Dashboard shows user info
- ✅ Logout clears session

## 🐛 Troubleshooting

**Database connection error:**
- Check PostgreSQL is running: `pg_isready`
- Verify DATABASE_URL in `backend/.env`

**Migration fails:**
- Make sure database exists
- Check user has CREATE permissions

**Frontend can't connect:**
- Verify backend is running on port 3000
- Check browser console for CORS errors
- Verify `VITE_API_BASE_URL` in `frontend/.env`

**TypeScript errors:**
- Run `npm install` in both backend and frontend
- Run `npx prisma generate` in backend

## 📝 Next Steps

After successful first test, you can continue with:
1. User profile management (Task 4.0)
2. Multi-chat system (Task 5.0)
3. Meal planning (Task 7.0)

See `tasks/tasks-family-meal-planner-mvp.md` for full task list.

