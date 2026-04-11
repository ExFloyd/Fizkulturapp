# SportMeet — Telegram Mini App

## Overview

A full-stack Telegram Mini App for sports event discovery in Moscow. Users can browse events, join them, view them on Yandex Maps, create new events, and manage their participation.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite + Tailwind CSS + Wouter
- **Maps**: Yandex Maps JavaScript API 2.1
- **Telegram SDK**: @twa-dev/sdk
- **State**: Zustand (for location picker state)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally
- `pnpm --filter @workspace/sport-app run dev` — run frontend locally

## App Screens

1. **Главная** (`/`) — Event feed with filters by activity type, district, date
2. **На карте** (`/map`) — Full-screen Yandex Map with all event markers
3. **Создать** (`/create`) — Step 1: Pick location on map; Step 2 (`/create/details`): Fill event form
4. **Мои события** (`/my-events`) — Events the user joined
5. **Профиль** (`/profile`) — Telegram user profile

## API Endpoints

- `GET /api/events` — list events with optional filters (activityType, district, date, telegramUserId)
- `POST /api/events` — create event
- `GET /api/events/:id` — get single event
- `POST /api/events/:id/join` — join event
- `POST /api/events/:id/leave` — leave event
- `GET /api/users/:telegramUserId/events` — get user's joined events
- `GET /api/activity-types` — list distinct activity types
- `GET /api/districts` — list distinct districts

## Database Schema

- `events` — sport events table
- `participants` — event participation join table

## Telegram Setup

1. Create a bot with @BotFather: `/newbot`
2. Create a Mini App: `/newapp` → link to your deployed URL
3. The app reads `WebApp.initDataUnsafe.user` for user identity
4. Replace `DEMO_KEY` in index.html with a real Yandex Maps API key from https://developer.tech.yandex.ru

## Yandex Maps API Key

The app uses Yandex Maps JavaScript API. Get a free key at:
https://developer.tech.yandex.ru/services/3

Then replace `DEMO_KEY` in `artifacts/sport-app/index.html` with your real key.
