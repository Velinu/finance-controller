# Frontend Auth + Dashboard Implementation Plan

> **For Claude:** Use executing-plans skill to implement task-by-task.

**Goal:** Build Next.js 15 frontend with login screen and dashboard initial layout using feature-based architecture.

**Architecture:** App Router with route groups for auth/protected pages. Next.js API routes proxy auth requests to NestJS backend and set HttpOnly cookies. Middleware guards protected routes.

**Tech Stack:** Next.js 15, shadcn/ui + Tailwind v4, TanStack Query v5, React Hook Form + Zod, axios, react-toastify.

---

### Task 1: Scaffold Next.js app

**Files:**
- Create: `apps/frontend/` (via CLI)

**Step 1: Create app**
```bash
cd apps/frontend && npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --no-turbopack --import-alias "@/*"
```

**Step 2: Install dependencies**
```bash
npm install axios @tanstack/react-query react-hook-form @hookform/resolvers zod react-toastify
npm install -D @types/node
```

**Step 3: Install shadcn**
```bash
npx shadcn@latest init
```
Choose: dark theme, default style, CSS variables yes.

**Step 4: Add shadcn components**
```bash
npx shadcn@latest add button input label card form
```

**Step 5: Commit**
```bash
git add apps/frontend
git commit -m "feat(frontend): scaffold Next.js 15 app with shadcn/ui"
```

---

### Task 2: Configure dark purple theme

**Files:**
- Modify: `apps/frontend/src/app/globals.css`
- Modify: `apps/frontend/tailwind.config.ts`

**Step 1: Update globals.css CSS variables**
```css
:root {
  --background: 240 13% 7%;        /* #0D0D14 */
  --foreground: 240 5% 96%;
  --card: 240 20% 12%;              /* #16162A */
  --card-foreground: 240 5% 96%;
  --border: 240 15% 20%;            /* #2A2A3E */
  --input: 240 15% 20%;
  --primary: 262 83% 63%;           /* #8B5CF6 */
  --primary-foreground: 0 0% 100%;
  --muted: 240 15% 18%;
  --muted-foreground: 240 10% 60%;
  --accent: 262 83% 55%;            /* #7C3AED hover */
  --destructive: 350 89% 60%;       /* #F43F5E */
  --ring: 262 83% 63%;
  --radius: 0.75rem;
}
```

**Step 2: Commit**
```bash
git add apps/frontend/src/app/globals.css
git commit -m "feat(frontend): configure dark purple theme tokens"
```

---

### Task 3: Create folder structure + CLAUDE.md

**Files:**
- Create: `apps/frontend/src/features/auth/components/.gitkeep`
- Create: `apps/frontend/src/features/auth/hooks/.gitkeep`
- Create: `apps/frontend/src/features/auth/schemas/.gitkeep`
- Create: `apps/frontend/src/features/dashboard/components/.gitkeep`
- Create: `apps/frontend/src/features/dashboard/hooks/.gitkeep`
- Create: `apps/frontend/src/lib/api.ts`
- Create: `apps/frontend/src/lib/query-client.ts`
- Create: `apps/frontend/CLAUDE.md`

**Step 1: Create directories**
```bash
mkdir -p apps/frontend/src/features/auth/{components,hooks,schemas}
mkdir -p apps/frontend/src/features/dashboard/{components,hooks}
mkdir -p apps/frontend/src/lib
```

**Step 2: Create query client**
```ts
// apps/frontend/src/lib/query-client.ts
import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 1000 * 60 * 5 },
  },
});
```

**Step 3: Create axios client**
```ts
// apps/frontend/src/lib/api.ts
import axios from 'axios';
import { toast } from 'react-toastify';

export const api = axios.create({ baseURL: '/api', withCredentials: true });

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const status = error.response?.status;
    if (status === 401) {
      try {
        await axios.post('/api/auth/refresh', {}, { withCredentials: true });
        return api.request(error.config);
      } catch {
        toast.error('Session expired. Please log in again.');
        setTimeout(() => window.location.replace('/login'), 1500);
      }
    }
    return Promise.reject(error);
  }
);
```

**Step 4: Create CLAUDE.md**
```markdown
# Finance Controller — Frontend CLAUDE.md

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
```

**Step 5: Commit**
```bash
git add apps/frontend/src/lib apps/frontend/src/features apps/frontend/CLAUDE.md
git commit -m "feat(frontend): add feature folder structure, api client, CLAUDE.md"
```

---

### Task 4: Providers (React Query + Toastify)

**Files:**
- Create: `apps/frontend/src/app/providers.tsx`
- Modify: `apps/frontend/src/app/layout.tsx`

**Step 1: Create providers**
```tsx
// apps/frontend/src/app/providers.tsx
'use client';
import { QueryClientProvider } from '@tanstack/react-query';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { queryClient } from '@/lib/query-client';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <ToastContainer
        position="top-right"
        theme="dark"
        toastStyle={{ background: '#16162A', border: '1px solid #2A2A3E' }}
      />
    </QueryClientProvider>
  );
}
```

**Step 2: Wrap layout**
```tsx
// apps/frontend/src/app/layout.tsx
import { Providers } from './providers';
// wrap children with <Providers>{children}</Providers>
```

**Step 3: Commit**
```bash
git add apps/frontend/src/app/providers.tsx apps/frontend/src/app/layout.tsx
git commit -m "feat(frontend): add React Query + Toastify providers"
```

---

### Task 5: Next.js auth route handlers

**Files:**
- Create: `apps/frontend/src/app/api/auth/login/route.ts`
- Create: `apps/frontend/src/app/api/auth/refresh/route.ts`
- Create: `apps/frontend/src/app/api/auth/logout/route.ts`

**Step 1: Login route**
```ts
// apps/frontend/src/app/api/auth/login/route.ts
import { NextRequest, NextResponse } from 'next/server';

const BACKEND = process.env.BACKEND_URL ?? 'http://localhost:3000';
const SECURE = process.env.NODE_ENV === 'production';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const res = await fetch(`${BACKEND}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const error = await res.json();
    return NextResponse.json(error, { status: res.status });
  }

  const { accessToken, refreshToken } = await res.json();
  const response = NextResponse.json({ ok: true });

  response.cookies.set('access_token', accessToken, {
    httpOnly: true, secure: SECURE, sameSite: 'strict', maxAge: 60 * 15,
  });
  response.cookies.set('refresh_token', refreshToken, {
    httpOnly: true, secure: SECURE, sameSite: 'strict', maxAge: 60 * 60 * 24 * 7,
  });

  return response;
}
```

**Step 2: Refresh route**
```ts
// apps/frontend/src/app/api/auth/refresh/route.ts
import { NextRequest, NextResponse } from 'next/server';

const BACKEND = process.env.BACKEND_URL ?? 'http://localhost:3000';
const SECURE = process.env.NODE_ENV === 'production';

export async function POST(req: NextRequest) {
  const refreshToken = req.cookies.get('refresh_token')?.value;
  if (!refreshToken) return NextResponse.json({ error: 'No refresh token' }, { status: 401 });

  const res = await fetch(`${BACKEND}/auth/refresh`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${refreshToken}` },
  });

  if (!res.ok) return NextResponse.json({ error: 'Refresh failed' }, { status: 401 });

  const { accessToken } = await res.json();
  const response = NextResponse.json({ ok: true });

  response.cookies.set('access_token', accessToken, {
    httpOnly: true, secure: SECURE, sameSite: 'strict', maxAge: 60 * 15,
  });

  return response;
}
```

**Step 3: Logout route**
```ts
// apps/frontend/src/app/api/auth/logout/route.ts
import { NextResponse } from 'next/server';

export async function POST() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete('access_token');
  response.cookies.delete('refresh_token');
  return response;
}
```

**Step 4: Commit**
```bash
git add apps/frontend/src/app/api
git commit -m "feat(frontend): add auth route handlers (login, refresh, logout)"
```

---

### Task 6: Middleware (route protection)

**Files:**
- Create: `apps/frontend/src/middleware.ts`

**Step 1: Write middleware**
```ts
// apps/frontend/src/middleware.ts
import { NextRequest, NextResponse } from 'next/server';

const PUBLIC = ['/login'];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (PUBLIC.some((p) => pathname.startsWith(p))) return NextResponse.next();

  const accessToken = req.cookies.get('access_token')?.value;
  if (!accessToken) {
    const url = req.nextUrl.clone();
    url.pathname = '/login';
    url.searchParams.set('reason', 'session_expired');
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = { matcher: ['/((?!_next|api|favicon.ico).*)'] };
```

**Step 2: Commit**
```bash
git add apps/frontend/src/middleware.ts
git commit -m "feat(frontend): add middleware for route protection"
```

---

### Task 7: Auth feature — schema + hook

**Files:**
- Create: `apps/frontend/src/features/auth/schemas/login.schema.ts`
- Create: `apps/frontend/src/features/auth/hooks/useLogin.ts`

**Step 1: Login schema**
```ts
// apps/frontend/src/features/auth/schemas/login.schema.ts
import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(1, 'Password is required'),
});

export type LoginFormData = z.infer<typeof loginSchema>;
```

**Step 2: useLogin hook**
```ts
// apps/frontend/src/features/auth/hooks/useLogin.ts
'use client';
import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { toast } from 'react-toastify';
import { api } from '@/lib/api';
import type { LoginFormData } from '../schemas/login.schema';

export function useLogin() {
  const router = useRouter();

  return useMutation({
    mutationFn: (data: LoginFormData) => api.post('/auth/login', data),
    onSuccess: () => router.push('/dashboard'),
    onError: (error: any) => {
      const message = error.response?.data?.message ?? 'Login failed';
      toast.error(message);
    },
  });
}
```

**Step 3: Commit**
```bash
git add apps/frontend/src/features/auth
git commit -m "feat(frontend): add login schema and useLogin mutation hook"
```

---

### Task 8: Login page

**Files:**
- Create: `apps/frontend/src/app/(auth)/login/page.tsx`
- Create: `apps/frontend/src/features/auth/components/LoginForm.tsx`

**Step 1: LoginForm component**
```tsx
// apps/frontend/src/features/auth/components/LoginForm.tsx
'use client';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'react-toastify';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { loginSchema, type LoginFormData } from '../schemas/login.schema';
import { useLogin } from '../hooks/useLogin';

export function LoginForm() {
  const searchParams = useSearchParams();
  const { mutate: login, isPending } = useLogin();

  const { register, handleSubmit, formState: { errors } } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  useEffect(() => {
    if (searchParams.get('reason') === 'session_expired') {
      toast.error('Session expired. Please log in again.');
    }
  }, [searchParams]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <Card className="w-[400px]">
        <CardHeader className="text-center">
          <div className="text-3xl mb-2">💜</div>
          <CardTitle className="text-2xl">Finance Controller</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit((data) => login(data))} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" {...register('email')} />
              {errors.email && <p className="text-destructive text-sm">{errors.email.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" {...register('password')} />
              {errors.password && <p className="text-destructive text-sm">{errors.password.message}</p>}
            </div>
            <Button type="submit" className="w-full" disabled={isPending}>
              {isPending ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
```

**Step 2: Login page**
```tsx
// apps/frontend/src/app/(auth)/login/page.tsx
import { Suspense } from 'react';
import { LoginForm } from '@/features/auth/components/LoginForm';

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
```

**Step 3: Commit**
```bash
git add apps/frontend/src/app/\(auth\) apps/frontend/src/features/auth/components
git commit -m "feat(frontend): add login page and LoginForm component"
```

---

### Task 9: Dashboard layout (sidebar + header)

**Files:**
- Create: `apps/frontend/src/app/(dashboard)/layout.tsx`
- Create: `apps/frontend/src/features/dashboard/components/Sidebar.tsx`
- Create: `apps/frontend/src/features/dashboard/components/Header.tsx`

**Step 1: Sidebar**
```tsx
// apps/frontend/src/features/dashboard/components/Sidebar.tsx
'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

const NAV = [
  { href: '/dashboard', label: 'Overview' },
  { href: '/uploads', label: 'Uploads' },
  { href: '/insights', label: 'Insights' },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 min-h-screen bg-card border-r border-border flex flex-col">
      <div className="p-6 border-b border-border">
        <span className="text-xl font-bold text-primary">💜 Finance</span>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {NAV.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              'flex items-center px-4 py-2 rounded-lg text-sm transition-colors',
              pathname === href
                ? 'bg-primary/10 text-primary border-l-2 border-primary'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted'
            )}
          >
            {label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
```

**Step 2: Header**
```tsx
// apps/frontend/src/features/dashboard/components/Header.tsx
'use client';
import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';

export function Header() {
  const router = useRouter();
  const { mutate: logout } = useMutation({
    mutationFn: () => api.post('/auth/logout'),
    onSuccess: () => router.push('/login'),
  });

  return (
    <header className="h-16 border-b border-border bg-card flex items-center justify-between px-6">
      <h1 className="text-lg font-semibold">Good morning 👋</h1>
      <Button variant="ghost" size="sm" onClick={() => logout()}>Sign out</Button>
    </header>
  );
}
```

**Step 3: Dashboard layout**
```tsx
// apps/frontend/src/app/(dashboard)/layout.tsx
import { Sidebar } from '@/features/dashboard/components/Sidebar';
import { Header } from '@/features/dashboard/components/Header';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
```

**Step 4: Commit**
```bash
git add apps/frontend/src/app/\(dashboard\) apps/frontend/src/features/dashboard/components
git commit -m "feat(frontend): add dashboard layout with sidebar and header"
```

---

### Task 10: Dashboard overview page (summary cards)

**Files:**
- Create: `apps/frontend/src/app/(dashboard)/dashboard/page.tsx`
- Create: `apps/frontend/src/features/dashboard/components/SummaryCard.tsx`

**Step 1: SummaryCard**
```tsx
// apps/frontend/src/features/dashboard/components/SummaryCard.tsx
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface SummaryCardProps {
  title: string;
  value: string;
  variant: 'income' | 'expense' | 'balance';
}

const variantStyles = {
  income: 'text-emerald-400',
  expense: 'text-rose-400',
  balance: 'text-primary',
};

export function SummaryCard({ title, value, variant }: SummaryCardProps) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className={cn('text-2xl font-bold', variantStyles[variant])}>{value}</p>
      </CardContent>
    </Card>
  );
}
```

**Step 2: Dashboard page**
```tsx
// apps/frontend/src/app/(dashboard)/dashboard/page.tsx
import { SummaryCard } from '@/features/dashboard/components/SummaryCard';

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-4">
        <SummaryCard title="Income" value="R$ —" variant="income" />
        <SummaryCard title="Expenses" value="R$ —" variant="expense" />
        <SummaryCard title="Balance" value="R$ —" variant="balance" />
      </div>
      <div className="rounded-lg border border-border bg-card p-6">
        <h2 className="text-sm font-semibold text-muted-foreground mb-4">Recent Transactions</h2>
        <p className="text-muted-foreground text-sm">Upload a CSV to see transactions.</p>
      </div>
    </div>
  );
}
```

**Step 3: Commit**
```bash
git add apps/frontend/src/app/\(dashboard\)/dashboard apps/frontend/src/features/dashboard/components/SummaryCard.tsx
git commit -m "feat(frontend): add dashboard overview page with summary cards"
```

---

### Task 11: Environment + root redirect

**Files:**
- Create: `apps/frontend/.env.local`
- Modify: `apps/frontend/src/app/page.tsx`

**Step 1: Env file**
```
BACKEND_URL=http://localhost:3000
```

**Step 2: Root redirect**
```tsx
// apps/frontend/src/app/page.tsx
import { redirect } from 'next/navigation';
export default function RootPage() { redirect('/dashboard'); }
```

**Step 3: Commit**
```bash
git add apps/frontend/src/app/page.tsx
git commit -m "feat(frontend): redirect root to dashboard"
```
