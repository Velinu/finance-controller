@AGENTS.md

# Finance Controller — Frontend

## Stack
- Next.js 15 (App Router)
- shadcn/ui + Tailwind v4
- TanStack Query v5 (server state)
- React Hook Form + Zod (forms)
- axios (HTTP client, see src/lib/api.ts)
- react-toastify (notifications)

## Architecture
Feature-based: all logic for a feature lives in `src/features/<name>/`.
- `components/` — UI components
- `hooks/` — React Query hooks (queries + mutations)
- `schemas/` — Zod schemas + inferred types

## Auth flow
- Tokens stored as HttpOnly cookies (set by Next.js route handlers)
- `src/middleware.ts` protects all routes under `/(dashboard)`
- Expired token mid-session: axios interceptor retries after refresh, then redirects
- Expired token on page load: middleware redirects to `/login?reason=session_expired`

## Error handling
- All API errors → toast.error() via React Query onError or axios interceptor
- Never expose raw error objects to UI

## Naming
- Files: kebab-case
- Components/types: PascalCase
- Hooks: camelCase with `use` prefix
- Route handlers: `src/app/api/<resource>/route.ts`
