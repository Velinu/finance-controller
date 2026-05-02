# Finance API — CLAUDE.md

## Project purpose

Personal finance controller. User uploads CSV of monthly spending → API parses it, stores transactions, serves dashboard data, and uses Gemini AI to generate expense improvement tips.

## Stack

- **Framework**: NestJS (Node.js)
- **Language**: TypeScript (strict)
- **Database**: Turso (libSQL/SQLite distributed) via `@prisma/adapter-libsql`
- **ORM**: Prisma
- **Auth**: JWT + Google OAuth
- **Validation**: Zod
- **AI**: Google Gemini
- **Deploy**: Render

## Naming conventions

| Target | Convention | Example |
|---|---|---|
| Files | kebab-case | `transaction.service.ts` |
| Classes | PascalCase | `TransactionService` |
| Variables/methods | camelCase | `findAllTransactions()` |
| Database fields | camelCase | `createdAt`, `userId` |
| REST endpoints | kebab-case | `/transaction-history` |
| Env variables | UPPER_SNAKE_CASE | `DATABASE_URL` |
| DTOs | PascalCase + suffix | `CreateTransactionDto` |
| Modules | kebab-case folder | `src/transactions/` |

## Module structure

```
src/
  auth/           # JWT strategy, Google OAuth, guards
  users/          # User entity, profile
  uploads/        # CSV parsing, file handling
  transactions/   # Transaction CRUD, categorization
  categories/     # Expense categories
  insights/       # Gemini AI tips generation
  prisma/         # PrismaService, PrismaModule
  common/         # Shared pipes, filters, interceptors, decorators
```

## Architecture rules

- Each module owns its own service, controller, and DTOs — no cross-module direct imports of repositories
- Use `PrismaModule` as global module — do not re-import in every feature module
- Validation at controller boundary using Zod schemas (via custom `ZodValidationPipe`)
- Business logic in services only — controllers handle HTTP, services handle logic
- AI calls isolated in `InsightsService` — never call Gemini directly from controllers
- CSV parsing isolated in `UploadsService` — validate structure before persisting

## Auth

- JWT for API access (Bearer token)
- Google OAuth for login flow
- Guard hierarchy: `JwtAuthGuard` default, `Public()` decorator to opt out
- Store only `userId` and `email` in JWT payload

## Validation

- Use **Zod** for all input validation
- Define schemas in `*.schema.ts` files alongside DTOs
- Custom `ZodValidationPipe` applied globally
- Never use `class-validator` — project uses Zod exclusively

## Database

- Turso via Prisma with `@prisma/adapter-libsql`
- `DATABASE_URL` = Turso connection string (`libsql://...`)
- `DATABASE_AUTH_TOKEN` = Turso auth token
- Schema in `prisma/schema.prisma`
- Migrations via `prisma migrate dev` locally, `prisma migrate deploy` on Render

## Environment variables

```
DATABASE_URL=
DATABASE_AUTH_TOKEN=
JWT_SECRET=
JWT_EXPIRES_IN=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_CALLBACK_URL=
GEMINI_API_KEY=
PORT=
```

## Testing

- Write tests for all services and controllers
- Unit tests: mock Prisma with `jest.mock`, mock external APIs
- E2E tests in `test/` for critical flows (auth, upload, insights)
- File naming: `*.spec.ts` for unit, `*.e2e-spec.ts` for e2e
- Run: `npm test`, `npm run test:e2e`

## Error handling

- Global `HttpExceptionFilter` for consistent error shape
- Throw NestJS `HttpException` subclasses from services (`NotFoundException`, `BadRequestException`, etc.)
- Never expose raw Prisma errors to client — catch and rethrow with meaningful messages

## CSV upload rules

- Accept `.csv` only — reject other formats with `400`
- Validate required columns before persisting (date, amount, description, category)
- Idempotent: detect duplicate uploads for same month/user, return existing data or replace based on user choice
- Parse amounts as numbers, dates as ISO strings

## Gemini AI (insights)

- Call Gemini after transaction data is available for a month
- Pass aggregated spend by category — never send raw PII or full transaction list
- Cache tips per user per month — do not re-call on every dashboard load
- Prompt in `insights/prompts/` folder as `.ts` constants

## Response shape

```ts
// Success
{ data: T, message?: string }

// Error
{ statusCode: number, message: string, error: string }
```

## File structure example

```
src/transactions/
  transactions.module.ts
  transactions.controller.ts
  transactions.service.ts
  dto/
    create-transaction.dto.ts
    create-transaction.schema.ts
  transactions.controller.spec.ts
  transactions.service.spec.ts
```
