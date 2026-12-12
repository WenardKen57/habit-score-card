# Habit Score Card

A web app for listing the habits you already have and scoring each one against the identity you want to build.

This checkout is milestone M4: the score card, plus request limits, security headers, and plain-text storage for habits and reasons. A host is not chosen yet. Set `TRUST_PROXY=true` only when a reverse proxy terminates HTTPS in front of the API.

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

Register and login set an httpOnly cookie named `habit.sid`. In production the cookie is also `Secure`, and it is always `SameSite=Lax`. Login and register allow 10 attempts per 15 minutes from one address. Identity, habit names, and reasons are stored as plain text with markup removed. A habit can be added only after the identity is set. New habits are unscored until you choose positive, negative, or neutral. Good and bad reasons are optional and can be saved on their own.
