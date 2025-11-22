# Setup Instructions

## Prerequisites

1. PostgreSQL 14+ installed and running
2. Node.js 18+ installed

## Database Setup

1. Create a PostgreSQL database:
```bash
createdb familymealplanner
```

Or using psql:
```sql
CREATE DATABASE familymealplanner;
```

2. Update `backend/.env` with your database URL:
```
DATABASE_URL=postgresql://user:password@localhost:5432/familymealplanner
```

3. Run Prisma migrations:
```bash
cd backend
npx prisma migrate dev --name init
```

## Environment Variables

### Backend (`backend/.env`)
- Set `DATABASE_URL` to your PostgreSQL connection string
- Set `JWT_SECRET` to a secure random string (min 32 characters)
- For LLM: Set `LLM_PROVIDER` and `LLM_API_KEY` (optional for first test)
- For SMS: Set Twilio credentials (optional for first test)

### Frontend (`frontend/.env`)
- `VITE_API_BASE_URL` should point to your backend (default: http://localhost:3000/api)

## Running the Application

### Start Backend
```bash
cd backend
npm run dev
```

Backend will run on http://localhost:3000

### Start Frontend
```bash
cd frontend
npm run dev
```

Frontend will run on http://localhost:3001

## First Test

1. Open http://localhost:3001 in your browser
2. You should see the login screen
3. Click "Registrieren" tab
4. Enter:
   - Email: test@example.com
   - Password: test1234
   - Name: Test User
   - Familienname: Test Family
5. Click "Registrieren"
6. You should be redirected to the dashboard

## Troubleshooting

- If database connection fails: Check PostgreSQL is running and DATABASE_URL is correct
- If migrations fail: Make sure database exists and user has permissions
- If frontend can't connect: Check backend is running on port 3000
