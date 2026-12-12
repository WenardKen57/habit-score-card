# Habit Score Card

A web app for listing the habits you already have and scoring each one against the identity you want to build.

This checkout is milestone M1: the repo, the User model, and account auth. Identity editing and the habit score card come in the next milestone. The client page only reports whether the API is reachable.

## Prerequisites

- Node.js 20 or newer
- MongoDB listening at `MONGODB_URI`

Tests do not need a running MongoDB. They start an in-memory database.

## Setup

1. Install dependencies from the repo root: `npm install`
2. Copy `.env.example` to `.env`
3. Set `SESSION_SECRET` to a long random string

## Scripts

- `npm test` runs the API auth tests
- `npm run dev` starts the API at http://127.0.0.1:5000 and the client at http://localhost:5173
- `npm start` starts the API only

## M1 API

| Method | Path | Auth |
| --- | --- | --- |
| GET | `/api/health` | No |
| POST | `/api/auth/register` | No |
| POST | `/api/auth/login` | No |
| POST | `/api/auth/logout` | No |
| GET | `/api/me` | Session cookie |

Register and login set an httpOnly cookie named `habit.sid`. `GET /api/me` returns that user's id, username, and identity.
