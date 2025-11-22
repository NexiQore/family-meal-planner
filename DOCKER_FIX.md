# Docker Authentication Issue - Quick Fix

## Problem
Docker requires authentication to pull images. You have two options:

## Option 1: Login to Docker Hub (Recommended)

```bash
docker login
```

Enter your Docker Hub credentials. If you don't have an account, create one at https://hub.docker.com

Then run:
```bash
cd "/Users/martin/Library/CloudStorage/OneDrive-Persönlich/NexiQore/Zukunfts-Arena/Projects/Family Meal Planner"
docker-compose up -d
```

## Option 2: Use Existing Supabase PostgreSQL

I noticed you have Supabase PostgreSQL running on port 54322. You can use that:

1. Update `backend/.env`:
```bash
DATABASE_URL=postgresql://postgres:postgres@localhost:54322/postgres
```

2. Create the database:
```bash
# Connect to Supabase postgres
docker exec -it supabase_db_CBB30-1 psql -U postgres -c "CREATE DATABASE familymealplanner;"
```

3. Update `backend/.env` again:
```bash
DATABASE_URL=postgresql://postgres:postgres@localhost:54322/familymealplanner
```

4. Run migrations:
```bash
cd backend
npx prisma migrate dev --name init
```

## Option 3: Install PostgreSQL Locally (No Docker)

If you prefer not to use Docker:

1. Install PostgreSQL via Homebrew:
```bash
brew install postgresql@14
brew services start postgresql@14
```

2. Create database:
```bash
createdb familymealplanner
```

3. Update `backend/.env`:
```bash
DATABASE_URL=postgresql://$(whoami)@localhost:5432/familymealplanner
```

4. Run migrations:
```bash
cd backend
npx prisma migrate dev --name init
```

