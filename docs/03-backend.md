# 03 — Backend (4 microservices)

Stack per service: Node 24 + TypeScript + Express + Vitest + supertest. Strict TDD, minimum code.
Each service is built with **hexagonal architecture** — see `06-hexagonal-architecture.md` for
the full pattern; this doc gives each service's external contracts and the data model.

## Layering inside each service (hexagonal)

```
domain/                     # entities, value objects, domain services, domain errors — PURE
application/
  ports/inbound/            # use-case interfaces (driving ports)
  ports/outbound/           # repository & gateway interfaces (driven ports)
  usecases/                 # use cases — depend on domain + outbound ports only
adapters/
  inbound/http/             # Express router + controllers (driving adapter) → call use cases
  outbound/mongo/           # repositories implementing outbound ports (driven adapter)
  outbound/http/            # clients to other services / the LLM (driven adapters)
config/container.ts         # composition root: build adapters, inject into use cases
app.ts / index.ts           # assemble Express app / bootstrap (connect Mongo, listen)
```

The domain + application core imports **no** infrastructure (`express`/`mongodb`/`fetch` in a
use case is a lint error). Only `config/container.ts` + `app.ts`/`index.ts` touch concrete
adapters. Routing/validation/auth live in the **inbound HTTP adapter**; Mongo access lives in
**outbound adapters**; inter-service + LLM calls are **outbound gateway adapters**.

Cross-cutting (from `@arthsaathi/shared`): inbound-adapter helpers (`makeExpressApp`,
`internalAuth`, `requireUser`, `errorHandler` mapping domain errors → envelope + status),
outbound-adapter helpers (`connectMongo`, `ownedCollection`), and generic ports + adapters
(`Clock`/`SystemClock`, `IdGenerator`/`UuidGenerator`, `DomainError` types). Error envelope
everywhere: `{ error: { code, message } }`.

Config via env only, read in `index.ts`/`container.ts` (never in the core): `PORT`, `MONGO_URI`,
`INTERNAL_TOKEN`, `IDENTITY_URL`, `PAYROLL_URL`, `ADVISOR_URL`, `LLM_BASE_URL`,
`LLM_BEARER_TOKEN`.

---

## Identity / Auth (`apps/identity`, 4001)

Simulated auth. Opaque, server-side random tokens (not JWT) — trivial to revoke and to test
deterministically; no signing key to manage in a mock.

| Method | Path | Auth | Body → Response |
|--------|------|------|-----------------|
| POST | `/auth/login` | none | `{userId, email?}` → `201 {accessToken, userId, expiresAt}` (upsert user + session) |
| POST | `/auth/introspect` | internal | `{accessToken}` → `{active:true, userId}` or `{active:false}` |
| GET  | `/auth/me` | Bearer | → `{userId, email}` |
| POST | `/auth/logout` | Bearer | invalidates session |

`introspect` is the single chokepoint every other service relies on (via the BFF).

---

## Payroll / Documents (`apps/payroll`, 4002)

Owns documents, extracted fields, payroll records, tax declarations. **Never** trusts a
client-supplied userId — identity comes from `X-User-Id` (+ valid `X-Internal-Token`).

| Method | Path | Auth | Notes |
|--------|------|------|-------|
| POST | `/documents` | internal | `{filename, mediaType, contentBase64}` → `201 {documentId, status:"uploaded"}`. Stores raw; does **not** call the LLM. |
| GET  | `/documents` | internal | List caller's documents (metadata only). |
| GET  | `/documents/:id` | internal | Owner-scoped metadata + extraction status. |
| GET  | `/documents/:id/raw` | internal | Advisor fetches `{contentBase64, mediaType}`. Owner-scoped. |
| PUT  | `/documents/:id/extracted` | internal | Advisor writes the structured `PayslipExtraction` back; Payroll materializes a `payrollRecord`. |
| GET  | `/payroll/records` · `/payroll/records/:id` | internal | Monthly breakup, deductions, taxable components, reimbursements, YTD. |
| GET/POST | `/payroll/declarations` | internal | Declared deductions (80C, 80D, HRA, …) for the checklist feature. |

Extraction is an **Advisor** concern (keeps responsibilities clean, avoids a
Payroll→Advisor→Payroll cycle). Payroll just stores the raw doc and accepts the structured
result back.

---

## AI-Advisor (`apps/advisor`, 4003)

All LLM orchestration + grounding + simulations + checklist. Holds **no** copy of user data;
pulls owner-scoped data from Payroll per request.

| Method | Path | Body → Behaviour |
|--------|------|------------------|
| POST | `/advisor/extract` | `{documentId}` → fetch raw from Payroll → LLM extract → validate → `PUT /documents/:id/extracted` → `200 {documentId, extracted}` |
| POST | `/advisor/qa` | `{question, documentId?}` → grounded answer `{answer, groundedOn, assumptions}` (+ qaHistory) |
| POST | `/advisor/explain` | `{component, payrollRecordId?}` → explanation grounded in that record |
| POST | `/advisor/simulate-tax` | `{additional80C?, otherAssumptions?}` → `{current, projected, delta, assumptions[]}` |
| POST | `/advisor/checklist` | derive proof checklist from declarations + extracted values |
| GET  | `/advisor/qa/history` | caller's Q&A history |

### LLM design

- The core depends on an outbound port **`LlmGateway`**; the production adapter
  (`adapters/outbound/http`) wraps `@arthsaathi/llm-client`, and tests inject a `FakeLlmGateway`
  (from `@arthsaathi/test-utils`). The grounding/prompt-building, tax-sim math, and checklist
  derivation are **pure domain code** — no port needed.
- **Extraction prompt:** fixed instruction — *"Extract the following payslip fields as strict
  JSON matching this schema; use null for fields not present; do not infer values not on the
  document"* — plus the schema. Send `pdfBase64`, or `imageBase64` + `imageMediaType`. Parse and
  validate with zod (`PayslipExtraction`). On parse failure → mark doc `failed`, return `422`.
- **Grounded Q&A prompt:** system preamble enforces grounding — *"Answer ONLY using the PAYROLL
  DATA and DOCUMENT provided below and any assumptions you state explicitly. If the data does
  not contain the answer, say so. Do not invent figures."* — followed by the serialized
  owner-scoped record(s) and the question. Response records `groundedOn` (the ids fed in).
- **Tax simulation & checklist:** the numeric/derivation logic runs in **our** `services/` code
  (deterministic, unit-testable), not the LLM. The LLM is used only to phrase explanations.
  Simulation states its assumptions explicitly (e.g. "old regime, 80C cap ₹1.5L, no other
  deductions"). Checklist derives, per declared deduction:
  `{ item, requiredProof, declaredAmount, evidenceSeenInPayslip, status: "missing"|"declared"|"verified" }`.
- **Deterministic mock:** `tools/mock-llm` (compose) + `FakeLlmClient` (tests) branch on
  `metadata.kind` ∈ `extract|qa|explain|simulate|checklist` and return fixed, schema-valid
  output that **echoes supplied figures** so tests can assert the answer was grounded.

---

## BFF / Gateway (`apps/bff`, 4000)

The only public service. On every protected request: call Identity `introspect` once → resolve
`userId` → forward downstream adding `X-User-Id` + `X-Internal-Token`.

| Method | Path | Orchestration |
|--------|------|---------------|
| POST | `/api/login` | → Identity `/auth/login` |
| POST | `/api/payslips` | → Payroll `POST /documents` → Advisor `POST /advisor/extract` → `{documentId, extracted, payrollRecordId}` |
| POST | `/api/qa` / `/api/explain` / `/api/simulate-tax` / `/api/checklist` | thin forwards to Advisor with identity injected |
| GET  | `/api/payroll/records` | forward to Payroll |

Protected routes reject missing/invalid tokens (401). Identity is **always** derived from the
token, **never** from a request-body field.

---

## MongoDB data model (db `arthsaathi`)

Every owned collection carries `ownerId`, indexed `ownerId`-first so scoping and performance
align.

```
users          { _id: userId, email?, createdAt }                       // unique sparse {email}
sessions       { _id, accessToken, userId, createdAt, expiresAt,        // unique {accessToken}; {userId}
                 revoked }
documents      { _id, ownerId, filename, mediaType, contentBase64,      // {ownerId, createdAt:-1}, {ownerId,_id}
                 status: "uploaded"|"extracted"|"failed",
                 extraction?: PayslipExtraction, createdAt }
payrollRecords { _id, ownerId, documentId, period:{month,year},         // {ownerId,"period.year":-1,"period.month":-1}
                 basicSalary, hra, lta, specialAllowance,
                 deductions:{ pf, professionalTax, incomeTaxTDS },
                 reimbursements, grossPay, netPay,
                 ytd:{ gross, net, tds, pf }, currency:"INR", createdAt }
taxDeclarations{ _id, ownerId, financialYear,                           // unique {ownerId, financialYear}
                 declared:{ sec80C, sec80D, hraClaim, homeLoanInterest, ... },
                 createdAt, updatedAt }
qaHistory      { _id, ownerId, question, answer,                        // {ownerId, createdAt:-1}
                 groundedOn:{ payrollRecordIds[], documentIds[] },
                 assumptions[], kind, createdAt }
```

`PayslipExtraction` (LLM structured-output contract & `PUT /documents/:id/extracted` body):
```
{ period:{month,year},
  basicSalary, hra, lta, specialAllowance,
  pf, professionalTax, incomeTaxTDS, reimbursements, grossPay, netPay,
  ytd:{ gross, net, tds, pf }, currency, fieldsFound:[string] }
```

## Security model & what to mock

- **Auth (simulated):** Identity issues opaque tokens; `introspect` is the only resolver; the
  token→user mapping is real in Mongo.
- **Inter-service trust:** shared-secret `INTERNAL_TOKEN` on `X-Internal-Token`; an `internalAuth`
  middleware guards every internal route. Identity arrives as `X-User-Id` set by the BFF only
  after introspection.
- **Ownership (encoded as a port contract):** the inbound adapter's `requireUser` middleware
  extracts `X-User-Id`; every **outbound repository port** takes `ownerId` as a required
  parameter, so no use case can express a cross-user query. The Mongo adapter scopes the query
  (`findOne({_id, ownerId})`); wrong owner → `null` → use case throws `NotFound` → HTTP 404. A
  **port contract test** runs the same suite against the in-memory fake and the real Mongo
  adapter to guarantee both enforce it identically.
- **Mocked:** the LLM wrapper, the IdP (simulated), document storage (base64 in Mongo).
- **Not mocked:** Mongo, and the ownership-scoping logic (genuinely enforced).

## TDD approach per service (by hexagonal ring)

- **Use-case ring (the bulk, pure):** instantiate a use case with in-memory fake outbound
  adapters (`InMemoryDocumentRepository`, `FakeLlmGateway`, `FakeClock`, …) — no Mongo, no
  Express, no HTTP. This is where most red→green→refactor happens.
- **Outbound adapter ring:** Mongo repos vs `mongodb-memory-server` (fast, hermetic, no Docker
  in CI); HTTP gateways vs a stubbed server (MSW-node). The dockerized `mongo` is only for
  `compose up`.
- **Inbound adapter ring:** supertest against the Express app (use cases real, outbound faked)
  — covers routing, validation, status codes, `internalAuth`/`requireUser`, identity injection.
- **Port contract ring:** one suite run against the fake **and** the real Mongo adapter — locks
  behavioural parity, especially the ownership → 404 invariant.

**First failing tests (write in this order — mostly at the use-case ring):**
1. Identity: `Login` use case mints a token (fake `SessionRepository`/`TokenGenerator`/`Clock`)
   → `Introspect` resolves it → unknown token → inactive. Then a supertest test for the HTTP
   adapter (`POST /auth/login → 201`).
2. Payroll: **`GetDocument` for a different `ownerId` → NotFound** (use-case ring, in-memory
   repo — the leakage test, written first as it shapes the `DocumentRepository` port); then the
   Mongo adapter contract test enforces the same; then supertest asserts `401` without
   `X-Internal-Token` and `404` for wrong owner.
3. Advisor: `ExtractPayslip` calls `LlmGateway` with the doc's base64 and persists the parsed
   extraction via `PayrollGateway` (both faked; assert exact field mapping); `AnswerQuestion`
   includes the user's netPay in the built prompt and returns `groundedOn`.
4. BFF: `UploadPayslip` use case composes `PayrollGateway.store` → `AdvisorGateway.extract`
   (faked); supertest asserts a protected route → `401` without a valid session and that the
   gateway adapters inject `X-User-Id` from introspection, **never** from the client body.
