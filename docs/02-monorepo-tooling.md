# 02 — Monorepo & Tooling

## Directory layout

```
arthsaathi/
├─ package.json              # private root; yarn workspaces; root scripts
├─ .yarnrc.yml               # yarn Berry config (nodeLinker: node-modules)
├─ yarn.lock
├─ turbo.json                # task pipeline + caching
├─ tsconfig.base.json        # shared compiler options
├─ .nvmrc                    # node 24
├─ .prettierrc.json
├─ .gitignore  .dockerignore
├─ .env.example              # every service env var documented
├─ docker-compose.yaml       # mongo + mock-llm + 4 services + web
├─ docker-compose.override.yaml  # (optional) bind-mounts + watch for hot reload
├─ docs/                     # these review docs
│
├─ apps/
│  ├─ bff/         # (4000)  hexagonal: src/{domain,application,adapters,config,app.ts,index.ts}
│  ├─ identity/    # (4001)  same hexagonal shape
│  ├─ payroll/     # (4002)  same hexagonal shape
│  ├─ advisor/     # (4003)  same hexagonal shape
│  └─ web/         # (3000)  hexagonal: src/{core,adapters,ui,config,main.tsx}; index.html, vite.config.ts
│
├─ packages/
│  ├─ contracts/      # @arthsaathi/contracts    — zod schemas + inferred TS types
│  ├─ llm-client/     # @arthsaathi/llm-client   — typed POST /llm/query wrapper
│  ├─ shared/         # @arthsaathi/shared       — server kit (see below)
│  ├─ test-utils/     # @arthsaathi/test-utils   — mongo-memory bootstrap, supertest helper, fixtures, FakeLlmClient
│  ├─ tsconfig/       # @arthsaathi/tsconfig     — base/node/react presets
│  └─ eslint-config/  # @arthsaathi/eslint-config— flat config (node + react variants)
│
└─ tools/
   └─ mock-llm/   # @arthsaathi/mock-llm — tiny Express app serving POST /llm/query in dev
```

Each **backend app** has the same **hexagonal** shape (see `06-hexagonal-architecture.md`):
`src/{domain, application/{ports,usecases}, adapters/{inbound/http, outbound/{mongo,http}},
config/container.ts}`. `src/app.ts` assembles the Express app from the inbound HTTP adapter +
composition root (imported directly by supertest, no network); `src/index.ts` connects Mongo and
calls `app.listen()`. The domain + application core imports no infrastructure.

## Package manager — Yarn workspaces

- Root `package.json`:
  ```jsonc
  {
    "private": true,
    "packageManager": "yarn@4.x",
    "workspaces": ["apps/*", "packages/*", "tools/*"],
    "engines": { "node": ">=24" }
  }
  ```
- `.yarnrc.yml`: `nodeLinker: node-modules` (most compatible with Vitest, Docker builds;
  avoids PnP friction for a first build).
- Internal deps use the workspace protocol, e.g. `"@arthsaathi/contracts": "workspace:^"`.
- `turbo` is invoked through yarn scripts (`yarn build` → `turbo run build`, etc.).

## Turborepo pipeline (`turbo.json`)

```jsonc
{
  "$schema": "https://turbo.build/schema.json",
  "globalDependencies": ["tsconfig.base.json", ".env"],
  "tasks": {
    "build":     { "dependsOn": ["^build"], "outputs": ["dist/**"] },
    "typecheck": { "dependsOn": ["^build"], "outputs": [] },
    "lint":      { "outputs": [] },
    "test":      { "dependsOn": ["^build"], "outputs": ["coverage/**"] },
    "dev":       { "cache": false, "persistent": true }
  }
}
```

- `dependsOn: ["^build"]` ensures upstream packages (`contracts`, `shared`, `llm-client`) are
  built before a consumer typechecks/tests/builds.
- `dev` is persistent + uncached (long-running watchers).

## TypeScript strategy

- `tsconfig.base.json` (root): `strict`, `target ES2022`, `module NodeNext`,
  `moduleResolution NodeNext`, `esModuleInterop`, `isolatedModules`,
  `noUncheckedIndexedAccess`, `declaration`, `composite` (for buildable packages).
- `packages/tsconfig` ships three presets that `extends` the base: `base.json`, `node.json`
  (services/libs), `react.json` (web: `jsx: react-jsx`, DOM libs).
- Each workspace's `tsconfig.json` extends the right preset and sets `rootDir`/`outDir`.
- **TS project references** between apps → packages for fast incremental builds and
  editor go-to-source.

## ESLint / Prettier

- `packages/eslint-config` exports a flat config with a `node` variant and a `react` variant
  (adds `react-hooks`, `jsx-a11y`, `testing-library`, `jest-dom`). Each workspace re-exports
  the variant it needs.
- Single root `.prettierrc.json`.

## Vitest strategy

- Use **Vitest** as the single test runner across the whole monorepo (a drop-in for Jest:
  jest-compatible `describe/it/expect`, `vi` for mocking). It transforms TS natively via esbuild —
  no `@swc/jest`/`ts-jest` and no per-file type-checking in the hot test loop. Type-safety is
  enforced separately by the `typecheck` task (`tsc --noEmit`) — a clean separation that keeps
  red→green cycles fast.
- Each workspace owns a `vitest.config.ts`. Services: `environment: 'node'` (+ supertest). Web:
  `environment: 'jsdom'` + `setupFiles` importing `@testing-library/jest-dom` (the matcher lib,
  which works under Vitest) and wiring the MSW server lifecycle.
- `@arthsaathi/*` packages resolve via the workspace; add a Vite `resolve.alias` only if needed.
- Coverage via `@vitest/coverage-v8`; thresholds enforced in M8.

## Shared packages — contracts without coupling

- **`@arthsaathi/contracts`** — the single source of truth for cross-service shapes
  (request/response DTOs, domain models, a standard error envelope). Defined with **zod**, with
  TS types derived via `z.infer`. Services import the **types** for compile-time safety and can
  reuse the **schemas** for runtime validation at boundaries. Internal DB/document models live
  inside each service and are **not** exported — services share the *contract*, not internals.
- **`@arthsaathi/llm-client`** — `queryLLM({ prompt, pdfBase64?, imageBase64?, imageMediaType?,
  metadata? })` POSTing to `/llm/query` with Bearer auth, reading `LLM_BASE_URL` /
  `LLM_BEARER_TOKEN`. Only the Advisor depends on it. Makes the mock↔Ollama swap and
  unit-mocking trivial.
- **`@arthsaathi/shared`** — reusable hexagonal building blocks:
  *inbound-adapter helpers* (`makeExpressApp`, `internalAuth` middleware validating
  `X-Internal-Token`, `requireUser` extracting `X-User-Id`, `errorHandler` mapping domain errors
  → `{error:{code,message}}` + status, `asyncHandler`); *outbound-adapter helpers* (`connectMongo`,
  `ownedCollection` used inside Mongo adapters to force `ownerId`); *generic ports + adapters*
  (`Clock`/`SystemClock`, `IdGenerator`/`UuidGenerator`, `DomainError` base types). Domain-specific
  ports live in each service, not here.
- **`@arthsaathi/test-utils`** — `mongodb-memory-server` lifecycle helpers, a supertest
  app-bootstrap helper, fixture/builder factories (`buildUser`, `buildPayslip`, …), reusable
  **in-memory fake adapters** (`InMemoryDocumentRepository`, `FakeLlmGateway`, `FakeClock`,
  `FakeIdGenerator`), and the port **contract-test** suites.
- **`@arthsaathi/tsconfig`**, **`@arthsaathi/eslint-config`** — config only, no runtime code.

**Decoupling rule:** apps depend on `packages/*` (downward only); apps **never** depend on each
other at build time — inter-service calls are HTTP at runtime, typed via
`@arthsaathi/contracts`. This is what keeps the four services independently deployable.

## docker-compose (local deploy)

Services: `mongo`, `mock-llm`, `identity`, `payroll`, `advisor`, `bff`, `web`.

- **One bridge network `arth`**; services reach each other by compose service name (DNS). The
  browser uses `localhost:PORT`, so `VITE_BFF_URL=http://localhost:4000` is host-facing.
- **Healthchecks + `depends_on: { condition: service_healthy }`** give the correct startup
  chain: `mongo` & `mock-llm` → backend services → `bff` → `web`.
- Key env vars:
  - identity/payroll/advisor: `MONGO_URI=mongodb://mongo:27017/arthsaathi`, `INTERNAL_TOKEN`
  - identity: `TOKEN_TTL` etc.
  - advisor: `LLM_BASE_URL=http://mock-llm:8080`, `LLM_BEARER_TOKEN=dev-token` (swap to Ollama later)
  - bff: `IDENTITY_URL`, `PAYROLL_URL`, `ADVISOR_URL`, `INTERNAL_TOKEN`
  - web: `VITE_BFF_URL=http://localhost:4000`
- `mongo` uses a named volume `mongo-data`.
- Optional `docker-compose.override.yaml` adds bind-mounts + watch commands for hot reload while
  keeping the base file production-like.

## Root scripts

```jsonc
{
  "scripts": {
    "dev":        "turbo run dev",
    "build":      "turbo run build",
    "test":       "turbo run test",
    "lint":       "turbo run lint",
    "typecheck":  "turbo run typecheck",
    "check":      "turbo run lint typecheck test",
    "format":     "prettier --write .",
    "compose:up":   "docker compose up --build",
    "compose:down": "docker compose down -v",
    "compose:logs": "docker compose logs -f"
  }
}
```
Targeted runs: `yarn workspace @arthsaathi/bff test` or `turbo run dev --filter=@arthsaathi/web`.

## Run locally without full compose (fast inner loop)

Avoids rebuilding service images / re-running `yarn install` on every change —
only MongoDB runs in a container; the apps run on the host with watch + HMR.

```bash
docker compose up -d mongo   # just the DB (mongo image only — no app build, no install)
yarn dev                     # turbo: builds packages (^build), then runs all dev servers
```
`yarn dev` starts identity/payroll/advisor/bff (`tsx watch`) + web (Vite) + mock-llm,
all using their localhost env defaults (`MONGO_URI=mongodb://localhost:27017/...`,
service URLs on localhost). Open `http://localhost:3000`. Stop with Ctrl-C; Mongo
keeps running (data persists in the `mongo-data` volume).

To point the Advisor at a live LLM for a local run, export the vars first (they
flow to the advisor process via turbo):
```bash
set -a; source .env; set +a; yarn dev    # uses the cloud wrapper / LM Studio from .env
```
Editing a `packages/*` library needs a rebuild for the services to pick it up
(`yarn workspace @arthsaathi/<pkg> build`); app code hot-reloads on its own.

## Cross-cutting constants (coordinate across services)

- Ports: bff 4000, identity 4001, payroll 4002, advisor 4003, web 3000, mock-llm 8080, mongo 27017.
- `@arthsaathi/contracts` is the shared boundary — any new DTO lands there, not in app code.
- LLM request body `{prompt, pdfBase64?, imageBase64?, imageMediaType?, metadata?}` is owned by
  `@arthsaathi/llm-client` + `tools/mock-llm`.
