# 04 — Frontend (`apps/web`)

Vite + React + TypeScript + react-router. Tested with Vitest + React Testing Library. Talks
**only** to the BFF (`VITE_BFF_URL`, default `http://localhost:4000`). Auth is a Bearer token
from `POST /api/login`. The frontend **never** sends a `userId` for data fetches — the BFF
derives identity from the token (user isolation guaranteed server-side).

The web app is also **hexagonal** (see `06-hexagonal-architecture.md`): React is a *driving
adapter*, the use-case core is plain TS with no React/`fetch`/`localStorage`.

## Directory layout

```
apps/web/
├─ index.html  package.json  tsconfig.json  vite.config.ts  vitest.config.ts
├─ .env (VITE_BFF_URL=http://localhost:4000)   .env.test
├─ tests/               # FULL-ROUTE INTEGRATION TESTS (real container + MSW), separate from src/
└─ src/
   ├─ main.tsx            # ReactDOM root → ui/providers + RouterProvider
   ├─ setupTests.ts       # jest-dom + MSW server lifecycle
   ├─ config/
   │  ├─ env.ts           # single typed read of import.meta.env (with test fallback)
   │  └─ container.ts     # composition root: build adapters → use cases (prod)
   ├─ core/                         # PURE — no React, no fetch, no localStorage
   │  ├─ domain/          # client domain types (compose @arthsaathi/contracts) + pure logic
   │  ├─ ports/           # outbound ports: AuthGateway, PayrollGateway, AdvisorGateway, TokenStore
   │  └─ usecases/        # loginUser, uploadPayslip, askQuestion, explainComponent,
   │                      #   simulateTax, buildChecklist, getPayrollRecords, logout
   ├─ adapters/
   │  ├─ http/            # baseClient.ts (fetch+Bearer+ApiError), HttpAuthGateway,
   │  │                   #   HttpPayrollGateway, HttpAdvisorGateway   (implement ports)
   │  └─ storage/         # LocalStorageTokenStore (only code touching localStorage, key "arth.token")
   └─ ui/                 # DRIVING ADAPTER
      ├─ app/             # router.tsx, RootLayout, AppLayout, ProtectedRoute
      ├─ pages/           # thin: wire hook → component (Login, Dashboard, Upload, Chat,
      │                   #   Explain, Simulate, Checklist, NotFound)
      ├─ providers/       # ServicesContext (DI of use cases) + QueryClientProvider + AuthProvider
      ├─ hooks/           # TanStack Query hooks that invoke use cases (never fetch directly)
      ├─ components/      # presentational (Button, Field, Spinner, ErrorBanner)
      └─ test/            # renderWithProviders.tsx, handlers.ts (MSW), server.ts, fixtures.ts
```

All request/response shapes come from `@arthsaathi/contracts` via
`import type { ... } from '@arthsaathi/contracts'`. No DTOs are redefined in the web app, so the
BFF and FE cannot drift.

## Route map (`createBrowserRouter`)

| Path | Element | Layout | Guard |
|------|---------|--------|-------|
| `/login` | `LoginPage` | `RootLayout` | public; if token → redirect `/` |
| `/` | `AppLayout` | `RootLayout` → `ProtectedRoute` → `AppLayout` | token required |
| `/` (index) | `DashboardPage` | `AppLayout` | protected |
| `/upload` | `UploadPage` | `AppLayout` | protected |
| `/chat` | `ChatPage` | `AppLayout` | protected |
| `/explain` | `ExplainPage` | `AppLayout` | protected |
| `/simulate` | `SimulatePage` | `AppLayout` | protected |
| `/checklist` | `ChecklistPage` | `AppLayout` | protected |
| `*` | `NotFoundPage` | `RootLayout` | public |

Redirects: no token on a protected route → `<Navigate to="/login" replace state={{from}} />`;
token present on `/login` → `<Navigate to="/" replace />`. `ProtectedRoute` reads the token
synchronously from `useAuth()`, so route protection is trivially testable.

## Ports, adapters & use cases

- **Outbound ports** (`core/ports/`): `TokenStore` (`get/set/clear`), `AuthGateway` (`login`),
  `PayrollGateway` (`getRecords`), `AdvisorGateway` (`uploadPayslip`, `ask`, `explain`,
  `simulate`, `checklist`). Defined in terms of `@arthsaathi/contracts` types.
- **`adapters/storage/LocalStorageTokenStore`** — the only code touching `localStorage`
  (`arth.token`); implements `TokenStore`.
- **`adapters/http/baseClient.ts`** — `request<T>(path, opts)` over `fetch`: prepend
  `env.BFF_URL`; attach `Authorization: Bearer <token>` from the injected `TokenStore`; **JSON
  everywhere** — for `/api/payslips` the browser base64-encodes the file client-side and POSTs
  `{filename, mediaType, contentBase64}` (matches the BFF/Payroll contract; no multipart/multer);
  non-2xx → `ApiError(status, code?, message)`; 401 → `tokenStore.clear()`.
- **`adapters/http/Http*Gateway`** — implement the gateway ports using `baseClient`, returning
  `@arthsaathi/contracts` types. Example:
  ```ts
  export class HttpAuthGateway implements AuthGateway {
    constructor(private client: BaseClient) {}
    login(req: LoginRequest) {
      return this.client.request<LoginResponse>('/api/login', { method: 'POST', body: req, auth: false });
    }
  }
  ```
- **Use cases** (`core/usecases/`) are pure and depend only on ports:
  ```ts
  export const loginUser = (d: { auth: AuthGateway; tokens: TokenStore }) =>
    async (req: LoginRequest) => {
      const res = await d.auth.login(req);   // AuthGateway port
      d.tokens.set(res.accessToken);          // TokenStore port
      return res;
    };
  ```

## State / data-fetching (UI ring)

**TanStack Query for all server state + a tiny AuthContext for the token. Hooks invoke use
cases, never `fetch`.**

- Every screen is server-state-driven (payroll, qa, explain, simulate, checklist, upload).
  TanStack Query gives loading/error/caching/refetch for free; the `mutationFn`/`queryFn` simply
  calls a use case resolved from `useServices()`.
- Components stay thin: a page calls `usePayrollRecords()` and renders `{isLoading, error, data}`.
- Mutations: `login`, `uploadPayslip`, `qa`, `explain`, `simulate`, `checklist`. Query:
  `payroll/records`. On login success the `loginUser` use case persists the token; on logout →
  `queryClient.clear()` to drop cached PII (privacy).
- Auth = Context (not Query): the token is client state read synchronously by `ProtectedRoute`;
  keeping it out of Query avoids async indirection on a synchronous guard. `AuthContext` reads
  the `TokenStore` port and exposes `{ token, login, logout }`.
- **DI:** `config/container.ts` builds `baseClient` + gateways + `LocalStorageTokenStore` + use
  cases; `ui/providers` exposes them via `ServicesContext`. Tests inject a container of fakes.

## Vitest + RTL on Vite

- **Vitest** transforms TS/TSX natively via esbuild (fast; no Babel chain; type-checking delegated
  to `tsc --noEmit`). It reuses Vite's config, so `import.meta.env` and aliases just work.
- **`environment: 'jsdom'`.**
- **`import.meta.env`** is read in one place — `src/config/env.ts`
  (`export const env = { BFF_URL: import.meta.env.VITE_BFF_URL ?? 'http://localhost:4000' }`).
  Vitest evaluates this through Vite, so `.env.test` supplies the test value; no mocking needed.
- **Network: MSW** (recommended over manual `vi.mock`). Tests exercise the **real**
  `client.ts` + endpoints + query hooks against intercepted HTTP, so the typed client + Bearer
  + error logic are covered. Handlers double as living API docs; flip happy/error per test with
  `server.use(...)`. `setupTests.ts`: `server.listen()` / `resetHandlers()` / `close()`.
- `renderWithProviders.tsx`: wraps `QueryClientProvider` (fresh client per test, `retry:false`,
  `gcTime:0`), `AuthContext.Provider`, and `RouterProvider`/`createMemoryRouter`.

## Two tiers of UI tests (write both)

Every UI feature gets **two** kinds of test:

1. **Component tests — in isolation, co-located.** Live **alongside the component**
   (`Foo.tsx` → `Foo.test.tsx` in the same folder). Render a single component/page with **fake
   services** (a test `ServicesContext`) and assert its own behaviour: rendering states, form
   wiring, prop/callback handling, loading/error branches. Fast and deterministic; no network.
2. **Route integration tests — full route, in `apps/web/tests/`.** Live in the top-level
   **`apps/web/tests/`** directory (separate from `src/`). Drive a **whole route** end-to-end
   through the **real container** (real use cases + `Http*Gateway` + `baseClient`) against **MSW**,
   exercising router + guards + hooks + typed client + Bearer/error handling together
   (e.g. *navigate to `/login` → submit → land on `/`*; *protected route without token → redirect*).

Component tests prove a unit renders/behaves correctly; integration tests prove a route actually
works wired up. Both run under the single Vitest config (`environment: 'jsdom'`).

## TDD order & thin components (by ring)

Core-out, one red→green→refactor per step:
1. **Use cases (pure)** — `loginUser`, then others — with fake gateways + in-memory `TokenStore`.
2. **Adapters** — `LocalStorageTokenStore` (unit); `baseClient` + `Http*Gateway` against **MSW**
   (Bearer attach, 401 clears token, error mapping).
3. **UI (two tiers, see above)** — for each piece write a **co-located component test**
   (`*.test.tsx` beside the component, fake services) **and** a **route integration test** in
   `apps/web/tests/` (real container + MSW). Order: `ProtectedRoute` redirect → `LoginPage`
   (form → mutation → navigate) → `DashboardPage` → remaining pages, each rendered via
   `renderWithProviders`.

Representative tests:
```tsx
// ProtectedRoute.test.tsx
test('redirects to /login when no token', () => {
  const router = createMemoryRouter([
    { path: '/', element: <ProtectedRoute><div>secret</div></ProtectedRoute> },
    { path: '/login', element: <div>login screen</div> },
  ], { initialEntries: ['/'] });
  render(<AuthProvider initialToken={null}><RouterProvider router={router} /></AuthProvider>);
  expect(screen.getByText('login screen')).toBeInTheDocument();
  expect(screen.queryByText('secret')).not.toBeInTheDocument();
});

// apps/web/tests/login.integration.test.tsx  (full-route, real container + MSW)
test('logs in, persists token, lands on dashboard', async () => {
  server.use(http.post('*/api/login', () => HttpResponse.json({ accessToken: 'tok_123' })));
  renderWithProviders(<App />, { route: '/login' });
  await userEvent.type(screen.getByLabelText(/user id/i), 'emp-1');
  await userEvent.click(screen.getByRole('button', { name: /sign in/i }));
  expect(await screen.findByRole('heading', { name: /dashboard/i })).toBeInTheDocument();
  expect(tokenStore.getToken()).toBe('tok_123');
});
```
```tsx
// LoginPage.tsx (thin component the test drives)
export function LoginPage() {
  const [userId, setUserId] = useState('');
  const { mutate, isPending, error } = useLogin();
  return (
    <form onSubmit={(e) => { e.preventDefault(); mutate({ userId }); }}>
      <Field label="User ID" value={userId} onChange={setUserId} />
      {error && <ErrorBanner message={error.message} />}
      <Button type="submit" disabled={isPending}>Sign in</Button>
    </form>
  );
}
```

## First vertical slice (web M1)

Login + token persistence + protected dashboard shell — the smallest end-to-end path proving
core, adapters, UI, env, and the test infra. Build order (core-out): scaffold `apps/web` +
vitest/MSW → `config/env.ts` → `core/ports` (`TokenStore`, `AuthGateway`) + `loginUser` use case
(pure test) → `LocalStorageTokenStore` + `baseClient` + `HttpAuthGateway` (MSW tests) →
`config/container.ts` + `ServicesContext`/`AuthProvider` → `ProtectedRoute` → router + layouts +
`LoginPage` + placeholder `DashboardPage` → full-flow login test green → reload-persistence test
green. After M1, each feature is one slice (port method + use case + gateway impl + MSW handler +
hook + thin component + page test).
