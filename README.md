# arthsaathi

> **artha** (wealth/finance) + **saathi** (companion) — a personalized financial-wellness &
> tax AI agent. Employees upload a payslip and get document-grounded answers about their pay
> and tax, with strict per-user privacy.

A Turborepo monorepo: four Express microservices (hexagonal architecture) + a React web app,
MongoDB for persistence, and a pluggable LLM backend. The deeper design lives in [`docs/`](./docs).

## Services & ports

| Service | Dir | Port | Role |
|---|---|---|---|
| Web | `apps/web` | 3000 | React UI (talks only to the BFF) |
| BFF / Gateway | `apps/bff` | 4000 | Only public service; auth + orchestration |
| Identity | `apps/identity` | 4001 | Simulated auth (token ↔ user) |
| Payroll | `apps/payroll` | 4002 | Documents, payroll records, declarations |
| Advisor | `apps/advisor` | 4003 | LLM orchestration (extract, Q&A, explain, simulate, checklist) |
| mock-llm | `tools/mock-llm` | 8080 | Deterministic dev LLM |
| MongoDB | (container) | 27017 | Persistence |

## Prerequisites

- **Node 24+** (`.nvmrc` → 24)
- **Corepack** (ships with Node) — pins **Yarn 4**: `corepack enable`
- **Docker Desktop** (for MongoDB and/or the full stack)

Install dependencies once:

```bash
corepack enable
yarn install
```

## Run with Docker Compose (full stack)

Everything in containers — Mongo, mock-llm, the four services, and the web app, wired with
healthchecks:

```bash
yarn compose:up        # build + start everything
```

- Web: <http://localhost:3000> · BFF API: <http://localhost:4000>
- Stop & wipe (removes the Mongo volume): `yarn compose:down`
- Tail logs: `yarn compose:logs`

Smoke-test the chain (login → upload → grounded Q&A) once it's up:

```bash
yarn smoke
```

> The Docker image caches `yarn install` as its own layer, so rebuilds only re-install when a
> `package.json`/`yarn.lock` changes — not on every code edit.

## Run locally (fast inner loop)

Only MongoDB runs in a container; the apps run on the host with watch + HMR — no image builds,
no repeated installs:

```bash
docker compose up -d mongo   # just the DB (mongo image only; published on :27017)
yarn dev                     # builds packages, then runs all services + web + mock-llm (watch)
```

Open <http://localhost:3000>. Stop with `Ctrl-C` (Mongo keeps running; `docker compose stop mongo`
to stop it). Editing a `packages/*` library needs a rebuild for services to pick it up
(`yarn workspace @arthsaathi/<pkg> build`); app code hot-reloads.

Run a single workspace if you prefer: `yarn workspace @arthsaathi/web dev`.

## LLM backend

The Advisor is LLM-agnostic (an `LlmGateway` port). The backend is chosen by env vars, which
`docker-compose.yaml` reads from a gitignored root `.env` (falling back to **mock-llm**).

| Backend | How |
|---|---|
| **mock-llm** (default) | Leave `LLM_*` unset in `.env`. Deterministic Markdown responses; no network. |
| **Cloud wrapper** | In `.env` set `LLM_PROVIDER=wrapper`, `LLM_BASE_URL=<wrapper url>`, `LLM_BEARER_TOKEN=<token>`. |
| **Local LM Studio** | `yarn compose:up:llm` with `LM_STUDIO_API_KEY` + `LM_STUDIO_MODEL` in `.env` (OpenAI-compatible). |

Copy `.env.example` → `.env` and edit. For a local `yarn dev` run, the Advisor defaults to
mock-llm; to use a real backend locally, `set -a; source .env; set +a; yarn dev`.

> Note: image payslips extract on any vision-capable model; PDFs need a backend that reads PDFs
> (the cloud wrapper does; a text-only local model won't).

## Quality gate

```bash
yarn check     # lint + typecheck + test across all workspaces
yarn build     # production build of every workspace
```

Tests run on **Vitest** (no live DB/LLM needed — Mongo via `mongodb-memory-server`, HTTP via
supertest/MSW). Coverage thresholds are enforced on the logic packages.

## Clear the database

```bash
yarn compose:down                                              # wipes the Mongo volume
# or, while running:
docker compose exec mongo mongosh arthsaathi --eval "db.dropDatabase()"
```

## Layout

```
apps/        bff · identity · payroll · advisor · web
packages/    contracts (zod DTOs) · shared (hex kit) · llm-client · test-utils · tsconfig · eslint-config
tools/       mock-llm
docs/        architecture, backend, frontend, hexagonal, TDD & milestones
```
