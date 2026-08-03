# AGENTS.md — Diepo Parra

Aplicación full-stack para gestión de clientes/propuestas (Next.js 15 + TypeScript + Prisma + PostgreSQL).

## Stack
- **Frontend/Backend unificado:** Next.js 15 (App Router), React 18, TypeScript, Tailwind CSS.
- **API:** Next.js API Routes (serverless).
- **DB:** PostgreSQL con Prisma ORM (migraciones en `prisma/`).
- **Auth:** JWT (registro, login, refresh tokens, rutas protegidas).
- **Tests:** Jest.
- **Lint/Format:** ESLint + Prettier.

## Estructura
- `app/` — App Router (api/, auth/, dashboard/, layout.tsx)
- `components/` — React reutilizables
- `lib/` — utilidades
- `prisma/` — schema + migraciones
- `__tests__/` — tests

## Comandos
- `npm run dev` — dev server (http://localhost:3000)
- `npm run build` / `npm start` — producción
- `npm test` / `npm run test:watch` / `npm run test:coverage`
- `npx prisma migrate dev` — migraciones
- `npx prisma studio` / `npx prisma generate`
- `npm run lint` / `npm run lint:fix`

## Variables de entorno
- `.env.local` (copiar de `.env.example`): `DATABASE_URL`, `NEXT_PUBLIC_API_URL`, `JWT_SECRET`.

## Notas para agentes
- Type safety en todo el proyecto: respetar tipos y no usar `any` sin justificación.
- La DB se gestiona con Prisma: cualquier cambio de esquema va por migración, no DDL manual.
- Autor en README: Juan Novoa (@jenovoas). Repo GitHub: jenovoas/diepo-parra.
