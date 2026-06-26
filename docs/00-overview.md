# 00 — Overview

> **arthsaathi** ("artha" = wealth/finance, "saathi" = companion) — a Personalized Financial
> Wellness & Tax AI Agent for employees.

## Problem

Employees struggle to interpret payslips. Salary components, statutory deductions,
reimbursements, tax declarations, and year-to-date (YTD) values are presented in a compact,
technical format. This generates repeated queries to Payroll, HR, and Finance teams —
especially around HRA, LTA, PF, professional tax, income-tax (TDS), reimbursements, and
investment-proof submissions.

## Goal

Reduce operational load by giving employees **instant, personalized, document-aware** answers
about their own pay and tax, while maintaining **strict user-level privacy** for sensitive
financial data. The aim is not only a working prototype but a demonstration of how AI can be
**safely and practically** applied to an internal employee-finance use case where **trust,
correctness, and privacy** are critical.

## What it does (functional scope)

1. **Upload payslip** (PDF or image).
2. **Extract / consume payslip fields**: basic salary, HRA, LTA, special allowance, PF,
   professional tax, income tax (TDS), reimbursements, gross pay, net pay, YTD values.
3. **Document-grounded Q&A**: e.g. *"Why is my net salary lower this month?"*, *"How much HRA
   did I receive?"*, *"What deductions were applied?"*
4. **Query structured payroll data**: monthly breakup, deductions, taxable components,
   reimbursements, YTD.
5. **Basic tax-saving simulations**: e.g. estimate the impact of additional Section 80C
   investment using simplified assumptions.
6. **Explain salary components**: HRA, LTA, special allowance, PF, gratuity, reimbursements,
   tax deductions — using values from the payslip wherever available.
7. **Personalized investment-proof checklist**: based on declared deductions and missing-proof
   status.
8. **Grounding rules**: answers are based **only** on uploaded documents, structured payroll
   data, and explicitly stated assumptions — never invented figures.

## Privacy & security (a first-class requirement)

- **User-level access control**: an employee can upload, view, and query only their **own**
  documents and payroll records.
- **Simulated auth**: user ID / session token / access token (no real IdP required).
- **No cross-user data leakage**: enforced at multiple layers (see `01-architecture.md`).
- Treat payslips, salary details, and tax info as **highly sensitive** personal financial data.

## Constraints & assumptions (from the brief)

- **Mocks acceptable**: payroll records, employee profiles, tax declarations, and LLM outputs
  may be simulated.
- **Not** production-grade tax/payroll compliance, encryption, or security certification.
- Focus on **clarity of explanation, correctness of basic calculations, grounding in available
  data, and sound system design**.
- External dependencies (payroll systems, document storage, LLM service, identity provider)
  may be simulated.

## How the LLM is accessed

The Advisor depends on an outbound **`LlmGateway`** port, so it is agnostic of the backend. A
`createLlmGateway` factory (the only place that knows the concrete LLM) selects a provider via
`LLM_PROVIDER`:
- **`wrapper`** — `POST {LLM_BASE_URL}/llm/query` with Bearer auth and body
  `{ prompt, pdfBase64?, imageBase64?, imageMediaType?, metadata? }`. In **development** this is
  **mocked** by the in-repo `tools/mock-llm` service returning deterministic responses.
- **`openai`** — an OpenAI-compatible `POST {LLM_BASE_URL}/chat/completions` (e.g. a local
  **LM Studio** or Ollama). Images are sent as vision content; extraction requests JSON output.
  Run it with `yarn compose:up:llm` (see `docker-compose.lmstudio.yaml`).

## Tech at a glance

| Concern        | Choice |
|----------------|--------|
| Monorepo       | Turborepo + **Yarn** workspaces (`@arthsaathi/*`) |
| Frontend       | Vite + React + TypeScript + react-router; Vitest + React Testing Library |
| Backend        | 4 microservices, Node + TypeScript + **Express**; Vitest + supertest |
| Persistence    | **MongoDB** |
| Deploy (local) | **docker-compose** only (no Terraform for now) |
| Architecture   | **Hexagonal (ports & adapters)** per service — core has no infra dependency |
| Methodology    | **Strict TDD**, minimum code, step-by-step (no one-shotting) |

## Reading order for these docs

1. `00-overview.md` — this file
2. `01-architecture.md` — services, data flow, privacy model
3. `02-monorepo-tooling.md` — repo layout, Yarn/Turbo/TS/Vitest, docker-compose
4. `03-backend.md` — service contracts, Mongo model, advisor/LLM design, security
5. `04-frontend.md` — routes, API client, state, RTL/MSW testing
6. `05-tdd-and-milestones.md` — TDD workflow and the milestone build order
7. `06-hexagonal-architecture.md` — ports & adapters pattern (backend + frontend), DI, testing
