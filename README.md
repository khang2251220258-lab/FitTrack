# FitTrack

FitTrack is being migrated from a Next.js mobile-style prototype into a real mobile architecture.

## Current structure

- `app/`, `components/`, `hooks/`, `lib/`: existing Next.js prototype UI
- `server/`: Express + Prisma + SQLite backend API
- `mobile/`: React Native + Expo mobile app

## Root scripts

From the repository root you can run:

```bash
npm run dev:web
npm run dev:server
npm run dev:mobile
```

To install all workspace dependencies:

```bash
npm run install:all
```

## Backend

The backend uses:

- Node.js
- Express.js
- Prisma ORM
- SQLite for local development
- JWT authentication
- Zod validation

### Backend scripts

```bash
cd server
npm install
npx prisma generate
npx prisma migrate dev
npm run db:seed
npm run dev
```

Or from the root workspace:

```bash
npm run dev:server
```

Backend runs at:

```bash
http://localhost:4000
```

### Main API routes

- `POST /auth/register`
- `POST /auth/login`
- `GET /auth/me`
- `PATCH /auth/me`
- `GET /auth/health`
- `POST /auth/water`
- `GET /auth/goals`
- `POST /auth/goals`

### Demo credentials

After seeding, use:

```text
email: alex@example.com
password: password123
```

## Mobile app

The mobile app uses:

- React Native
- Expo
- TypeScript
- Fetch-based API client

### Mobile scripts

```bash
cd mobile
npm install
npm run start
```

Or from the root workspace:

```bash
npm run dev:mobile
```

Set the API URL with:

```bash
EXPO_PUBLIC_API_URL=http://localhost:4000
```

## Notes

- The old Next.js prototype is still present as a UI reference.
- The target end state is to replace that prototype with the React Native app and keep the Express API + database as the source of truth.
- For production, replace SQLite with PostgreSQL and move JWT secrets and API URLs to environment variables.
