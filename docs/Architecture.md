# Architecture

## Current implementation

The React entry point in web/main.tsx owns the three inputs and theme. web/money.ts parses INR strings to integer paise before subtraction. Vite bundles the UI with Tailwind into dist. api/start.ts binds Express to loopback. api/app.ts serves dist and GET /api/health. Saved scenarios use browser localStorage on explicit save. No financial values cross the HTTP boundary.

## Planned service boundaries

```mermaid
flowchart TD
  UI[Responsive web client] --> API[Express API]
  API --> Auth[Session and ownership checks]
  Auth --> Ledger[Accounts and transactions]
  Auth --> Bills[Recurring bills and payments]
  Auth --> Groups[Shared expenses]
  Ledger --> DB[(PostgreSQL via Prisma)]
  Bills --> DB
  Groups --> DB
  DB --> Worker[Reminder worker]
  Worker --> Queue[Redis queue]
  Queue --> Push[Notification delivery]
```

Use one application with independent modules initially. Add background processing when recurring reminders ship. Keep user identity server-side. Scope every read and write to the authenticated owner or verified group membership. Composite keys in db/001.sql prevent mismatched account references. Authorization and read isolation still require API tests before real users.

## Data contracts

- Transactions have positive amounts and an income or expense direction. Compute balances from opening paise and signed entries. Return large integer amounts as decimal strings over JSON.
- Posting a bill must create one expense and one linked payment atomically. Deduplicate retries with a request key before enabling writes. Derive outstanding amounts from payments. Never subtract a paid bill twice.
- Use India local dates for due dates and UTC instants for reminders. Check split totals in one transaction and allocate leftover paise deterministically.
- For a disposable empty PostgreSQL database run `psql -v ON_ERROR_STOP=1 -d genb_dev -f db/001.sql` once. Baseline the schema in Prisma in v0.4. Back up before later migrations and test restore on a separate instance.
- Before public release verify authentication, session revocation, access controls, recovery, monitoring and load targets. Capacity remains unmeasured.

## Dashboard and navigation

Hash routes keep local links reloadable on the Express static server. Home opens #dashboard. The dashboard reads planner values directly. The browser holds demo entries separately from saved plans. Demo changes reset on reload. No transactions are posted to a server.

The 7-day chart shows seven local calendar days including today. The 30-day chart groups the same rolling window into six five-day buckets. Pending bills never enter cash flow. Category limits and expense distribution use 30 days. Dashboard masking is a display control. Opening the planner reveals editable values.

Use Ctrl+K to search pages, or More on mobile. Planned features display a preview label. Unknown routes provide a link back to the dashboard.

## Public website

The public header links Home, Features, How it works, About, Contact and Dashboard. The footer also provides Privacy, Terms, Planner and Saved plans. Public URLs use hash navigation, including #how-it-works and #demo. The tour calculates values locally with the same integer-paise helper as the planner and explicitly transfers a draft on the final step. The landing chart always uses the original sample data. Contact links to GitHub Issues and never submits a message automatically.
