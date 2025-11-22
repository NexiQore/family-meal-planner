# Database Setup Guide

## Option 1: Docker (Recommended - Easiest)

If you have Docker installed:

```bash
# Start PostgreSQL database
docker-compose up -d

# Wait a few seconds for database to start, then run migrations
cd backend
npx prisma migrate dev --name init
```

The database will be available at `localhost:5432` with:
- User: `postgres`
- Password: `password`
- Database: `familymealplanner`

## Option 2: Local PostgreSQL Installation

If you have PostgreSQL installed locally:

1. **Create the database:**
   ```bash
   createdb familymealplanner
   ```

   Or using psql:
   ```sql
   psql postgres
   CREATE DATABASE familymealplanner;
   \q
   ```

2. **Update `backend/.env`:**
   ```bash
   DATABASE_URL=postgresql://YOUR_USERNAME:YOUR_PASSWORD@localhost:5432/familymealplanner
   ```

3. **Run migrations:**
   ```bash
   cd backend
   npx prisma migrate dev --name init
   ```

## Option 3: Cloud Database (Supabase, Railway, etc.)

If using a cloud PostgreSQL service:

1. Get your connection string from your provider
2. Update `backend/.env`:
   ```bash
   DATABASE_URL=your_cloud_connection_string
   ```

3. Run migrations:
   ```bash
   cd backend
   npx prisma migrate dev --name init
   ```

## Verify Database Connection

After setup, test the connection:

```bash
cd backend
npx prisma db push --skip-generate
```

You should see: "Database synchronized successfully"

## Troubleshooting

**"Can't reach database server":**
- Check PostgreSQL is running: `pg_isready` or `docker ps`
- Verify DATABASE_URL in `backend/.env` is correct
- Check firewall/network settings

**"Database does not exist":**
- Create the database first (see Option 2)
- Or use Docker (Option 1) which creates it automatically

**"Authentication failed":**
- Check username/password in DATABASE_URL
- For Docker: use `postgres` / `password`
- For local: use your PostgreSQL credentials

