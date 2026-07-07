# Changelog

## [ABH-3] - 2026-07-07

### Added

- BudgetWise project README describing the delivered prototype and local run flow
- documentation for the implemented full-stack vertical slice
- implementation notes covering architecture, shipped scope, and release blockers

### Implemented in codebase

- Next.js frontend shell with dashboard-style layout, sidebar nav, budget progress, goals summary, and transaction preview UI
- Express + TypeScript API with JWT auth, signup/login/profile routes, and settings update route
- CRUD APIs for accounts, categories, transactions, budgets, goals, and recurring transactions
- dashboard summary, reports, and CSV export endpoints
- startup recurring transaction materialization
- zod validation and file-backed persistence via `data/budgetwise.json`

### Known gaps vs original target brief

- production PostgreSQL + Drizzle-backed persistence is not wired yet
- Vite/Tailwind/shadcn stack is not what currently shipped
- deployment assets for Vercel/ECS/RDS are not present yet
- password reset flow is placeholder-level only
- frontend does not yet expose the full requested app workflow over live API data
