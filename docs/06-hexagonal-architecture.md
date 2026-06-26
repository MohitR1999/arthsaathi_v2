# 06 — Hexagonal Architecture (Ports & Adapters)

Every product service (the 4 backend services **and** the web app) is built with **hexagonal
architecture**. The domain/application core has **zero dependency on infrastructure** — Express,
MongoDB, `fetch`, `localStorage`, and the LLM HTTP wrapper are all *adapters* on the outside.
Infrastructure depends on the core; the core never depends on infrastructure (dependency
inversion).

> `tools/mock-llm` is dev infra, not a product service — it stays a trivial Express app and is
> exempt from this structure.

## The three rings

```
        ┌──────────────────────── Adapters (infra) ───────────────────────┐
        │  inbound / driving                       outbound / driven       │
        │  ┌───────────────┐                       ┌───────────────────┐   │
        │  │ Express router│                       │ Mongo repository  │   │
        │  │ + controllers │                       │ HTTP gateway (svc)│   │
        │  │ (HTTP adapter)│                       │ LLM gateway (HTTP)│   │
        │  └──────┬────────┘                       └────────▲──────────┘   │
        │         │ calls inbound port                      │ implements   │
        │         ▼                                          │ outbound port│
        │   ┌─────────────────── Application ─────────────────────────┐    │
        │   │  use cases (implement inbound ports)                     │    │
        │   │  depend ONLY on: domain + outbound port interfaces       │    │
        │   │   ┌──────────────────── Domain ──────────────────────┐   │    │
        │   │   │ entities, value objects, domain services, errors │   │    │
        │   │   │ PURE — no framework, no I/O                       │   │    │
        │   │   └──────────────────────────────────────────────────┘   │    │
        │   └──────────────────────────────────────────────────────────┘    │
        └────────────────────────────────────────────────────────────────────┘
   Composition root (config/container.ts): the ONLY place that imports concrete adapters
   and wires them into use cases. Nothing else knows which infra is in use.
```

- **Domain** — entities, value objects, domain services, domain errors. Pure TS. No `express`,
  no `mongodb`, no `fetch`.
- **Application** — *use cases* that orchestrate the domain and call **outbound ports**. Use
  cases implement **inbound ports** (their public contracts).
- **Ports** — interfaces owned by the core:
  - **Inbound (driving) ports** = use-case contracts (e.g. `LoginUseCase`, `AskQuestionUseCase`).
  - **Outbound (driven) ports** = what the core needs from the world (e.g.
    `SessionRepository`, `PayslipRepository`, `LlmGateway`, `PayrollGateway`, `Clock`,
    `IdGenerator`).
- **Adapters** — implement/consume ports:
  - **Inbound (driving) adapters** = Express controllers/routers (and, on the web, React).
  - **Outbound (driven) adapters** = Mongo repositories, HTTP gateways to other services, the
    LLM HTTP client, the browser's `localStorage`.
- **Composition root** — `config/container.ts`: constructs concrete adapters and injects them
  into use cases (manual constructor injection — **no DI framework**, keeping code minimal).

## Backend service layout (every `apps/<svc>`)

```
apps/<svc>/src/
  domain/                       # entities, value objects, domain services, domain errors — PURE
  application/
    ports/
      inbound/                  # use-case interfaces (driving ports)
      outbound/                 # repository & gateway interfaces (driven ports)
    usecases/                   # use-case implementations (depend on domain + outbound ports only)
  adapters/
    inbound/http/               # Express router + controllers (driving adapter) → call inbound ports
    outbound/mongo/             # repositories implementing outbound ports (driven adapter)
    outbound/http/              # clients to other services / the LLM (driven adapters)
  config/
    container.ts                # composition root: build adapters, inject into use cases
  app.ts                        # assemble the Express app from the http inbound adapter + container
  index.ts                      # bootstrap: connect Mongo, app.listen()
  test/                         # (or co-located *.test.ts)
```

**Import rule (enforced by ESLint `no-restricted-imports` / import boundaries):**
`domain` imports nothing outward. `application` imports `domain` + its own `ports` only.
`adapters` import `application` ports + `domain`. Only `config` and `app.ts`/`index.ts` import
concrete adapters. A use case importing `mongodb` or `express` is a lint error.

### Where the four services land

- **Identity** — domain: `User`, `Session`, token/expiry rules. Outbound ports:
  `UserRepository`, `SessionRepository`, `TokenGenerator`, `Clock`. Use cases: `Login`,
  `Introspect`, `Logout`, `GetMe`. (`TokenGenerator`/`Clock` ports make tests deterministic —
  no real randomness/time in the core.)
- **Payroll/Documents** — domain: `Document`, `PayrollRecord`, `TaxDeclaration`, and the
  **ownership invariant**. Outbound ports: `DocumentRepository`, `PayrollRecordRepository`,
  `DeclarationRepository`, `IdGenerator`, `Clock`. Use cases: `StoreDocument`, `GetRawDocument`,
  `SaveExtraction` (materializes a `PayrollRecord`), `ListDocuments`, `GetPayrollRecords`, …
- **AI-Advisor** — domain: grounding/prompt-building, tax-simulation math, checklist derivation
  (all **pure**, hence trivially unit-tested). Outbound ports: `LlmGateway`, `PayrollGateway`
  (to fetch owner-scoped data from Payroll). Use cases: `ExtractPayslip`, `AnswerQuestion`,
  `ExplainComponent`, `SimulateTax`, `BuildChecklist`.
- **BFF/Gateway** — thin orchestration domain. Outbound ports: `IdentityGateway`,
  `PayrollGateway`, `AdvisorGateway`. Use cases: `LoginUser`, `UploadPayslip` (compose
  store→extract), `AskQuestion`, … Inbound HTTP adapter is the only public surface; identity
  resolution + header injection live in the outbound gateway adapters / a small inbound
  middleware.

## Privacy becomes a port contract (stronger than before)

The outbound repository ports are defined so that **`ownerId` is a required parameter of every
method** — there is no method that can fetch across users:

```ts
// application/ports/outbound/DocumentRepository.ts  (Payroll service)
export interface DocumentRepository {
  save(doc: NewDocument): Promise<Document>;            // doc carries ownerId
  findById(ownerId: string, id: string): Promise<Document | null>;
  listByOwner(ownerId: string): Promise<DocumentSummary[]>;
  saveExtraction(ownerId: string, id: string, ex: PayslipExtraction): Promise<void>;
}
```

No use case can *express* a cross-user query, because the port has no API for it. The Mongo
adapter implements the scoping (`findOne({ _id, ownerId })`, wrong owner → `null` → use case
throws `NotFound` → HTTP 404). The same guarantee is locked by a **port contract test** (below).

## Composition root (manual DI, minimal)

```ts
// config/container.ts  (Payroll)
export function buildContainer(db: Db) {
  const documents = new MongoDocumentRepository(db);        // outbound adapter
  const records   = new MongoPayrollRecordRepository(db);
  return {
    storeDocument: new StoreDocument(documents, new UuidGenerator(), new SystemClock()),
    saveExtraction: new SaveExtraction(documents, records),
    // ...
  };
}
// app.ts
export function createApp(container: Container) {
  return makeExpressApp(buildHttpRouter(container));        // inbound adapter
}
```

Tests build their own container with **fake** adapters; production wires Mongo/HTTP. Nothing
outside `container.ts` knows the concrete infra.

## Testing by ring (this is where hexagonal pays for itself)

| Test kind | What it covers | Doubles used | Tooling |
|-----------|----------------|--------------|---------|
| **Use-case / domain** *(the majority)* | business logic, grounding, sim math, ownership rules | in-memory fake outbound adapters | plain Vitest, no I/O |
| **Outbound adapter** | Mongo repo / HTTP gateway honour their port | real Mongo (memory-server) / stub HTTP | Vitest + `mongodb-memory-server` / MSW-node |
| **Inbound adapter (HTTP)** | routing, validation, status, auth middleware, identity propagation | real use cases + fake outbound (or full wire) | Vitest + supertest |
| **Port contract** | fake **and** real adapter behave identically (esp. ownership → 404) | run one suite against both | Vitest |

The use-case ring is pure and fast, so strict TDD runs there: write a failing use-case test with
an in-memory repo, make it green, refactor — no Mongo, no Express, no HTTP. Adapters get their
own thin tests; the contract test guarantees the fake you test against and the real Mongo adapter
can't diverge (protects the privacy invariant).

In-memory fakes (e.g. `InMemoryDocumentRepository`, `FakeLlmGateway`, `FakeClock`) live in
`@arthsaathi/test-utils` so every service reuses them.

## Frontend hexagonal (`apps/web`)

React is a **driving adapter**, not the center. The use-case core is plain TS, testable with no
React and no network.

```
apps/web/src/
  core/
    domain/      # client domain types (compose @arthsaathi/contracts) + pure logic
    ports/       # outbound ports: AuthGateway, PayrollGateway, AdvisorGateway, TokenStore
    usecases/    # pure: loginUser, uploadPayslip, askQuestion, simulateTax, buildChecklist, ...
  adapters/
    http/        # HttpAuthGateway, HttpPayrollGateway, HttpAdvisorGateway (fetch→BFF) + base client
    storage/     # LocalStorageTokenStore (implements TokenStore)
  ui/            # DRIVING ADAPTER: pages, components, layouts, ProtectedRoute, react-router
    providers/   # ServicesContext (DI of use cases) + QueryClientProvider + AuthProvider
    hooks/       # TanStack Query hooks that invoke use cases (not fetch directly)
  config/
    container.ts # composition root: build adapters → use cases (prod); tests build with fakes
  main.tsx
```

- **Outbound ports**: `AuthGateway` (`login`), `PayrollGateway` (`getRecords`), `AdvisorGateway`
  (`ask`, `explain`, `simulate`, `checklist`, `uploadPayslip`), `TokenStore`
  (`get`/`set`/`clear`).
- **Adapters**: HTTP gateways wrap a single `fetch` client (base URL, Bearer attach from
  `TokenStore`, `ApiError` mapping, 401→clear). `LocalStorageTokenStore` is the only code that
  touches `localStorage`.
- **UI**: pages call use cases via `useServices()` (the `ServicesContext`); TanStack Query hooks
  invoke use cases and provide loading/error/cache. Components stay presentational.
- **DI**: production `container.ts` wires HTTP + localStorage adapters; tests inject fakes.

### Frontend testing by ring

- **Use-case tests (pure TS):** `loginUser({ authGateway, tokenStore })({ userId })` with fake
  gateway + in-memory token store — assert token persisted, errors surfaced. No React.
- **Adapter tests:** `HttpAuthGateway` against **MSW** (Bearer attach, error mapping, 401 clears
  token); `LocalStorageTokenStore` unit.
- **Component tests (RTL, co-located):** render a page/component beside its source with a test
  `ServicesContext` providing **fake use cases** (fast, deterministic).
- **Route integration tests (RTL + MSW, in `apps/web/tests/`):** drive a whole route through the
  real container against MSW. Both tiers are supported by `renderWithProviders`. (See `04-frontend.md`.)

## Reconciling with "minimum code"

Hexagonal adds interfaces and a composition root. We keep it minimal and non-dogmatic:

- **Introduce an outbound port only for a real boundary** — persistence, another service, the
  LLM, the clock, id/token generation, browser storage. No speculative ports, no port for code
  that has no external dependency.
- **No DI framework** — manual constructor injection in one `container.ts` per service.
- **Inbound ports can be the use-case classes themselves** when a separate interface adds nothing
  (we add an explicit inbound interface only where it aids testing/readability).
- **Domain stays anemic-free but small** — logic lives with the data it concerns; no
  getters/setters ceremony.
- **`tools/mock-llm` stays trivial** (not hexagonal).

Net effect: a few extra interface files per service, in exchange for a pure core that needs no
Mongo/Express/HTTP to test, infrastructure that is swappable (Mongo→other DB, mock-llm→Ollama)
without touching business logic, and a privacy invariant encoded in the type system.

## Constraints — unchanged

Hexagonal is purely internal structuring. Still: Turborepo + Yarn (`@arthsaathi/*`), Vite +
React + react-router, 4 Express services, MongoDB, Vitest + supertest + RTL + MSW, docker-compose
only, deterministic mock LLM, strict TDD with minimum code. Nothing in the external contracts,
ports list, infra, or milestones changes — only the inside of each service does.
