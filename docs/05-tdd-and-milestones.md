# 05 — TDD Workflow & Milestones

## The TDD loop (every unit of work)

1. **Red** — write the failing test first (supertest for HTTP, RTL for UI, plain unit for libs).
2. **Green** — write the **minimum** code to pass.
3. **Refactor** — with tests green.
4. **Gate** — `yarn typecheck && yarn lint` before moving on.

Rules:
- Never implement an endpoint/component without a failing test that demanded it.
- No one-shot multi-feature commits — one slice at a time.
- Write the **cross-user leakage test early** (it shapes the repository layer).

## Test strategy summary (by hexagonal ring — see `06`)

| Ring | Tooling | Notes |
|------|---------|-------|
| **Use-case / domain** *(the bulk)* | Vitest (pure) | use cases with in-memory fake outbound adapters; sim math, grounding, checklist, ownership rules — no I/O |
| **Outbound adapter** | Vitest + `mongodb-memory-server` / MSW-node | Mongo repos & HTTP gateways honour their port |
| **Inbound adapter (backend)** | Vitest + supertest | routing, validation, status, `internalAuth`/`requireUser`, identity injection |
| **Port contract** | Vitest | same suite vs fake **and** real adapter — locks parity (esp. ownership → 404) |
| **Frontend use cases** | Vitest (pure) | `loginUser`, etc. with fake gateways/token store — no React |
| **Frontend component** *(co-located)* | Vitest + RTL | each component/page in isolation with fake services; states, form wiring, error branches |
| **Frontend route integration** *(`apps/web/tests/`)* | Vitest + RTL + **MSW** | whole route via real container; `Http*Gateway` + router + guards + Bearer/error; jsdom |

Coverage thresholds enforced in M8.

## Milestones (each ships green and independently)

### Deliverable 0 — Reviewable plan docs *(current step)*
Write `docs/00..05` for review. **Pause for user approval before M0.**

### M0 — Repo skeleton (no product code)
Yarn workspaces, `turbo.json`, `tsconfig.base.json`, eslint/prettier, `.env.example`, empty
`packages/tsconfig` + `packages/eslint-config`.
**Done:** `yarn install` succeeds; `yarn turbo run lint` runs clean.

### M1 — Thinnest vertical slice, end-to-end
Smallest path that proves the whole spine: **login → upload payslip → extract via mock LLM →
ask one grounded question**, all through the BFF, with ownership enforced and a deterministic
`FakeLlmClient` / `mock-llm`.

Build order (each fully TDD'd before the next depends on it; within a service, build **core-out**
— domain/use-cases with in-memory fakes → outbound adapters + contract test → inbound HTTP
adapter (supertest) → composition root):
1. **`@arthsaathi/shared`** — inbound/outbound adapter helpers (`makeExpressApp`, `internalAuth`,
   `requireUser`, `errorHandler`, `connectMongo`, `ownedCollection`) + generic ports/adapters
   (`Clock`/`SystemClock`, `IdGenerator`/`UuidGenerator`, `DomainError`). Tiny, fully tested.
2. **`@arthsaathi/contracts`** — error envelope, `PayslipExtraction`, the M1 DTOs.
   **`@arthsaathi/test-utils`** — in-memory fakes + contract-suite scaffolding.
3. **Identity** — `Login`/`Introspect` use cases (fakes) → Mongo session adapter + contract test
   → HTTP adapter (`/auth/login`, `/auth/introspect`).
4. **Payroll** — **cross-user `NotFound` use-case test first** (shapes `DocumentRepository` port)
   → `StoreDocument`/`GetRawDocument`/`SaveExtraction` use cases (materialize `payrollRecord`) →
   Mongo adapter + ownership contract test → HTTP adapter.
5. **`@arthsaathi/llm-client`** + **`tools/mock-llm`** (the `LlmGateway` HTTP adapter + dev mock).
6. **Advisor** — `ExtractPayslip`/`AnswerQuestion` use cases with `FakeLlmGateway` +
   `FakePayrollGateway` → HTTP gateway adapters → inbound HTTP adapter.
7. **BFF** — `LoginUser`/`UploadPayslip`/`AskQuestion` orchestration use cases with fake gateways
   → HTTP gateway adapters (identity injection) → inbound HTTP adapter.
8. **Web M1** — `loginUser` use case (fake gateways) → `LocalStorageTokenStore` + `HttpAuthGateway`
   (MSW) → container/providers → `ProtectedRoute` + `LoginPage` + dashboard shell.
9. **docker-compose** — mongo + mock-llm + 4 services + web; healthchecks; one smoke test of
   the M1 path.

**Done:** `yarn test` green across touched packages; `yarn compose:up` serves the chain
web→bff→advisor→mock-llm returning a grounded answer; ownership enforced (the leakage test
passes); healthchecks pass.

### M2 — Dashboard + structured payroll
`GET /api/payroll/records` end-to-end; Dashboard renders monthly breakup, deductions, taxable
components, reimbursements, YTD.

### M3 — Upload UX + extraction status
Upload page → `POST /api/payslips` → upload/extraction status surfaced to the user.

### M4 — Chat Q&A (grounded)
Chat thread + input; `POST /api/qa`; shows `groundedOn` / assumptions.

### M5 — Explain components
`POST /api/explain` for HRA, LTA, PF, gratuity, reimbursements, tax — grounded in payslip values.

### M6 — Tax-saving simulation
`POST /api/simulate-tax` — input additional 80C → estimated impact with explicit assumptions.

### M7 — Investment-proof checklist
`POST /api/checklist` — per-deduction proof items with missing/declared/verified status.

*(M4–M7 each = backend slice + FE hook + MSW handler + thin component + page test.)*

### M8 — Hardening
zod runtime validation at all boundaries, error envelope everywhere, logger, Vitest coverage
thresholds, single `yarn turbo run lint typecheck test build` gate green.

## End-to-end verification (manual)

1. `yarn compose:up`.
2. Open `http://localhost:3000`, log in as user A.
3. Upload a payslip → see extracted fields on the dashboard.
4. Ask *"Why is my net salary lower this month?"* → grounded answer (served by `mock-llm`).
5. Log in as user B → confirm **none** of user A's data is visible (privacy).

## Definition of done (per merge)

`yarn turbo run lint typecheck test build` all green; coverage thresholds met; the cross-user
leakage test present and passing.
