# 01 — Architecture

## Services

Four backend microservices + a web app + a mock LLM + MongoDB. **Only the BFF is publicly
reachable by the browser**; every other service binds to the internal compose network.

| Service        | App dir         | Port  | Responsibility |
|----------------|-----------------|-------|----------------|
| BFF / Gateway  | `apps/bff`      | 4000  | Single public entry. Holds session, resolves identity once, injects it downstream, orchestrates multi-service flows. |
| Identity / Auth| `apps/identity` | 4001  | Simulated auth. Opaque token ↔ userId, `introspect` chokepoint. |
| Payroll / Docs | `apps/payroll`  | 4002  | Owns documents, extracted fields, payroll records, tax declarations. |
| AI-Advisor     | `apps/advisor`  | 4003  | All LLM orchestration: extract, grounded Q&A, simulate, explain, checklist. |
| Web            | `apps/web`      | 3000  | Vite + React UI. Talks only to the BFF. |
| Mock LLM       | `tools/mock-llm`| 8080  | Dev stand-in for the LLM wrapper (`POST /llm/query`). |
| MongoDB        | (container)     | 27017 | Persistence. |

## Data flow

```
                         ┌─────────────────────────────────────────────┐
  Browser                │              compose network "arth"          │
  (apps/web)             │                                              │
     │  Bearer token     │   introspect(token) → {active,userId}        │
     ▼                   │   ┌──────────────┐                           │
  ┌──────┐  X-User-Id +  │   │  identity    │ 4001 ── Mongo(sessions)   │
  │ BFF  │──X-Internal───┼──▶│ (apps/...)   │                           │
  │ 4000 │   Token       │   └──────────────┘                           │
  └──┬───┘               │   ┌──────────────┐                           │
     │  POST /api/payslips│  │  payroll     │ 4002 ── Mongo(documents,   │
     │  ─────────────────┼──▶│  /documents  │        payrollRecords,     │
     │                   │   └──────┬───────┘        taxDeclarations)    │
     │  POST /api/qa      │         ▲                                    │
     │  ─────────────────┼──┐      │ /documents/:id/raw                  │
     │                   │  ▼      │ PUT /extracted                      │
     │                   │  ┌──────┴───────┐   ┌──────────────┐          │
     └───────────────────┼─▶│  advisor     │──▶│  mock-llm    │ 8080     │
                         │   │  4003        │   │  /llm/query  │          │
                         │   └──────────────┘   └──────────────┘          │
                         └─────────────────────────────────────────────┘
```

**Upload flow** (one call from the browser):
`POST /api/payslips` → BFF introspects token → Payroll `POST /documents` (stores raw) →
Advisor `POST /advisor/extract` (fetches raw, calls LLM, parses, `PUT`s extraction back →
Payroll materializes a `payrollRecord`) → BFF returns `{ documentId, extracted, payrollRecordId }`.

**Grounded Q&A flow**:
`POST /api/qa` → BFF injects identity → Advisor pulls the caller's owner-scoped payroll data
from Payroll → builds a grounded prompt → calls the LLM → returns
`{ answer, groundedOn, assumptions }` and appends to `qaHistory`.

## Privacy model — defense in depth

This is the most important design property. Three independent layers:

1. **Network boundary.** The BFF is the only service with a browser-facing port. The other
   services are reachable only on the internal compose network.

2. **Identity propagation (resolved once, never trusted from the client body).**
   - The browser sends a `Bearer <accessToken>`.
   - The BFF calls Identity `POST /auth/introspect` to resolve `token → userId`.
   - The BFF forwards to downstream services adding two headers: `X-User-Id` and a shared-secret
     `X-Internal-Token`.
   - Downstream services accept identity **only** from `X-User-Id`, and **only** when
     `X-Internal-Token` matches the configured secret. A direct hit to a downstream service
     without the internal token is rejected (401), so a user identity cannot be forged.

3. **Ownership scoping at the data layer.**
   - Every "owned" Mongo collection carries an `ownerId` and is indexed `ownerId`-first.
   - All reads/writes go through a shared `ownedRepo(collection)` wrapper that **forces**
     `ownerId` into the query: `findOne({ _id, ownerId })`, never "fetch by id then check".
   - A wrong owner yields **404** (not 403) to avoid disclosing that a resource exists.
   - Because the Advisor fetches Payroll data using the **same** propagated `X-User-Id`, it is
     physically unable to retrieve another user's data even if its own logic had a bug.

**Auditability.** Advisor responses include `groundedOn` (the exact record/document ids fed into
the prompt) so every answer has a traceable, owner-scoped data provenance.

## Why these service boundaries

- **Identity is isolated** so token→user resolution is a single, testable chokepoint.
- **Payroll owns data; Advisor owns intelligence.** Payroll never calls the LLM (no
  Payroll→Advisor→Payroll cycle); Advisor never stores a private copy of user data (it pulls
  per-request, owner-scoped). This keeps responsibilities clean and the privacy story simple.
- **BFF is the only public surface**, so authn/z and orchestration live in exactly one place.

## What is mocked vs real

| Concern | Dev/Test |
|---------|----------|
| LLM wrapper | Mocked: `tools/mock-llm` container + in-process `FakeLlmClient` for unit tests |
| Identity provider | Simulated: opaque tokens, but the token→user mapping is **real** in Mongo so end-to-end ownership tests are honest |
| Document storage | base64 stored in Mongo (not S3) |
| MongoDB | **Real** — `mongodb-memory-server` in tests, container in dev |
| Ownership scoping | **Real** — genuinely enforced (this is the thing under test) |
