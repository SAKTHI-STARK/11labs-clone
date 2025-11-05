# Postgres Setup

This project now uses PostgreSQL directly via a Node.js/Express backend. The frontend has been updated to call the backend API endpoints which persist data in Postgres.

## What Changed
- Removed Supabase client library
- Added Express + node-postgres backend in `server/`
- Moved types to `src/lib/types.ts`
- Updated auth to use JWT cookies
- Added API proxy in Vite for development

## Quick Start

1. Install server dependencies:
```bash
cd server
npm install
```

2. Set up your `.env` file:
```bash
cp server/.env.example server/.env
# Edit .env with your Postgres connection string and JWT secret
```

3. Start the backend:
```bash
npm run start:server
```

4. In another terminal, start the frontend:
```bash
npm run dev
```

## API Endpoints

The Express backend provides these endpoints:

Auth:
- POST /api/auth/signup
- POST /api/auth/signin  
- POST /api/auth/signout
- GET  /api/auth/session

Agents:
- GET    /api/agents
- GET    /api/agents/:id  
- POST   /api/agents
- PATCH  /api/agents/:id
- DELETE /api/agents/:id

## Database Schema

The backend creates these tables if they don't exist:

```sql
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE agents (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
  name TEXT,
  description TEXT,
  avatar_url TEXT,
  system_prompt TEXT,
  first_message TEXT,
  voice_model TEXT, 
  voice_pitch NUMERIC,
  voice_speed NUMERIC,
  voice_tone NUMERIC,
  voice_accent TEXT,
  llm_model TEXT,
  llm_temperature NUMERIC,
  llm_max_tokens INTEGER,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
```

## Environment Variables

Backend (server/.env):
```
POSTGRES_URL=postgres://user:pass@localhost:5432/dbname
JWT_SECRET=your-jwt-secret
PORT=3001
```

The Vite dev server proxies `/api/*` requests to `localhost:3001`.