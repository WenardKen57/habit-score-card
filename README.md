# Habit Score Card

A web app for listing the habits you already have and scoring each one against the identity you want to build.

This checkout is milestone M2: accounts, the identity you want to build, and a score card for the habits you already have. Good and bad reasons come in the next milestone.

## Prerequisites

- Node.js 20 or newer
- MongoDB listening at `MONGODB_URI`

Tests do not need a running MongoDB. They start an in-memory database.

## Setup

1. Install dependencies from the repo root: `npm install`
2. Copy `.env.example` to `.env`
3. Set `SESSION_SECRET` to a long random string

## Scripts

- `npm test` runs the API tests
- `npm run dev` starts the API at http://127.0.0.1:5000 and the client at http://localhost:5173
- `npm start` starts the API only

## API

| Method | Path | Auth |
| --- | --- | --- |
| GET | `/api/health` | No |
| POST | `/api/auth/register` | No |
| POST | `/api/auth/login` | No |
| POST | `/api/auth/logout` | No |
| GET | `/api/me` | Session cookie |
| PUT | `/api/me/identity` | Session cookie |
| GET | `/api/habits` | Session cookie |
| POST | `/api/habits` | Session cookie |
| PUT | `/api/habits/:id` | Session cookie |
| DELETE | `/api/habits/:id` | Session cookie |

Register and login set an httpOnly cookie named `habit.sid`. A habit can be added only after the identity is set. New habits are unscored until you choose positive, negative, or neutral.
