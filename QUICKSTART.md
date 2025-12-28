# Quick Start Guide

## Prerequisites

1. **Node.js 18+** - Install from [nodejs.org](https://nodejs.org/)
2. **PostgreSQL** - Install and start PostgreSQL server
3. **Redis** - Install and start Redis server
4. **Google Gemini API Key** - Get from [makersuite.google.com/app/apikey](https://makersuite.google.com/app/apikey)

## Setup Steps

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Backend

Create `backend/.env` file:

```env
DATABASE_URL=postgresql://user:password@localhost:5432/spur
REDIS_URL=redis://localhost:6379
GEMINI_API_KEY=your-gemini-api-key-here
PORT=3001
NODE_ENV=development
```

### 3. Create Database

```bash
# Connect to PostgreSQL and create database
createdb spur

# Or using psql:
psql -U postgres -c "CREATE DATABASE spur;"
```

### 4. Run Database Migrations

```bash
cd backend
npm run migrate
```

### 5. Start Redis

```bash
# On macOS with Homebrew:
brew services start redis

# On Linux:
redis-server

# Or using Docker:
docker run -d -p 6379:6379 redis:alpine
```

### 6. Start Development Servers

From the root directory:

```bash
npm run dev
```

This starts:
- Backend API on http://localhost:3001
- Frontend on http://localhost:3000

## Testing the System

1. Open http://localhost:3000 in your browser
2. Send a message to start a conversation
3. Try triggering escalation by:
   - Sending negative messages
   - Asking to "speak to a human"
   - Repeating the same issue multiple times

## Troubleshooting

### Database Connection Issues
- Ensure PostgreSQL is running: `pg_isready`
- Check DATABASE_URL in `backend/.env`
- Verify database exists: `psql -l | grep spur`

### Redis Connection Issues
- Ensure Redis is running: `redis-cli ping` (should return "PONG")
- Check REDIS_URL in `backend/.env`

### Gemini API Issues
- Verify API key is correct in `backend/.env`
- Check API quota and billing on Google AI Studio dashboard
- Ensure the API key has access to Gemini Pro model

### Frontend Not Loading
- Ensure backend is running on port 3001
- Check browser console for errors
- Verify proxy configuration in `frontend/vite.config.ts`
