# Backend reference — local mock API only

This folder contains a **runnable Node 20+ HTTP backend scaffold**, fully self-contained with zero third-party packages. It demonstrates route names, JSON shapes, pagination, in-memory actions, event/audit concepts, request validations, and cross-role notification semantics. It **does not power the GitHub Pages UI**: the UI uses browser `localStorage` so it works as a static GitHub Pages site.

## Start
```bash
cd backend
npm start
# curl http://127.0.0.1:4100/api/health
```
The server binds only to 127.0.0.1 and defaults to read-only. For intentional **local-only**, throwaway API POST tests, use `DEMO_MUTATIONS=1 npm start`. Do not expose that mode to the internet. Restarting resets its state. It is **not** a secure authentication service, not a payment verification service, and not a production database.

## Routes
- GET `/api/health`
- GET `/api/v1/contracts/schema`
- GET `/api/v1/demo/test-scenarios`
- GET `/api/v1/:resource`, pagination (`page`, `pageSize`) and filters (`date`, `status`, `teamId`, etc.)
- GET `/api/v1/:resource/:id`
- POST `/api/v1/:resource` for development fixtures only, except `users`
- PATCH `/api/v1/:resource/:id` for development fixtures only, except `users`
- POST `/api/v1/demo/reset` to reset local state, only with DEMO_MUTATIONS enabled.

Resource names: `users`, `teams`, `bookings`, `inventory`, `conversations`, `leads`, `contracts`, `content`, `collaborations`, `marketing`, `handovers`, `approvals`, `notifications`, `expenses`, `purchases`, `movements`, `payroll_advances`, `payroll_deductions`, `payroll_bonuses`, `attendance`, `issues`, `audit`.

`demoData.json` contains synthetic accounts, bookings and prices, no real customers. `x-demo-actor-id` is an auditing placeholder **not a security credential**.

## What the real programmer must replace
Implement server-side authentication, hashed passwords, session and refresh token policies, database schema from `docs/DATABASE_SCHEMA_POSTGRES.sql`, atomic booking slot constraints, durable notifications/outbox, protected file receipts, transactionally correct handover state machine, idempotent payments, audit logs, least-privilege RBAC and per-record access. Follow `docs/MASTER_IMPLEMENTATION_PROMPT_AR.md` and `docs/API_AND_EVENTS.md`.
