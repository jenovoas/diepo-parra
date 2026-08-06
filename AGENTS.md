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

<!-- code-review-graph MCP tools -->
## MCP Tools: code-review-graph

**IMPORTANT: This project has a knowledge graph. ALWAYS use the
code-review-graph MCP tools BEFORE using Grep/Glob/Read to explore
the codebase.** The graph is faster, cheaper (fewer tokens), and gives
you structural context (callers, dependents, test coverage) that file
scanning cannot.

### When to use graph tools FIRST

- **Exploring code**: `semantic_search_nodes_tool` or `query_graph_tool` instead of Grep
- **Understanding impact**: `get_impact_radius_tool` instead of manually tracing imports
- **Code review**: `detect_changes_tool` + `get_review_context_tool` instead of reading entire files
- **Finding relationships**: `query_graph_tool` with callers_of/callees_of/imports_of/tests_for
- **Architecture questions**: `get_architecture_overview_tool` + `list_communities_tool`

Fall back to Grep/Glob/Read **only** when the graph doesn't cover what you need.

### Key Tools

| Tool | Use when |
| ------ | ---------- |
| `detect_changes_tool` | Reviewing code changes — gives risk-scored analysis |
| `get_review_context_tool` | Need source snippets for review — token-efficient |
| `get_impact_radius_tool` | Understanding blast radius of a change |
| `get_affected_flows_tool` | Finding which execution paths are impacted |
| `query_graph_tool` | Tracing callers, callees, imports, tests, dependencies |
| `semantic_search_nodes_tool` | Finding functions/classes by name or keyword |
| `get_architecture_overview_tool` | Understanding high-level codebase structure |
| `refactor_tool` | Planning renames, finding dead code |

### Workflow

1. The graph auto-updates on file changes (via hooks).
2. Use `detect_changes_tool` for code review.
3. Use `get_affected_flows_tool` to understand impact.
4. Use `query_graph_tool` pattern="tests_for" to check coverage.
