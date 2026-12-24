# GEN B | Personal finance and bill planning

**GEN B is a personal finance app that calculates how much you can spend after setting aside money for bills and savings. Built with React, TypeScript and Express, it supports INR amounts down to the paise.**

[Quick start](#run-locally) · [Architecture](docs/Architecture.md) · [Database model](docs/ERD.md) · [Roadmap](docs/Roadmap.md) · [Changelog](CHANGELOG.md)

## How much can I spend?

A bank balance can include money already set aside for rent, utilities or a savings goal. The **Safe-to-Spend** calculator separates those commitments from the amount available for everyday purchases.

| Example monthly plan | Amount |
| --- | ---: |
| Available balance | ₹25,000 |
| Upcoming unpaid bills | −₹9,500 |
| Savings reserve | −₹5,000 |
| **Safe to spend** | **₹10,500** |

Change any amount to see the result immediately. If the balance drops to ₹12,000 in this example, GEN B shows a **₹2,500 shortfall**. Include only unpaid bills and reserves still held in the balance.

## What works in v0.4.0

- **Database** saves spending plans across restarts via Prisma and embedded PostgreSQL. [Import, backup and recovery](docs/Database.md) covers the optional external PostgreSQL connection.
- **Single-user release** shares one local workspace. Authentication and persistent transaction history are planned.
 
- **Public site** includes Features, How it works, About, Contact, Privacy and Terms. The walkthrough uses a separate draft until you choose Use in planner.
- **Support** links to public GitHub Issues. Do not post private financial information.
 
- **Dashboard** links the live spending calculation to the planner. The other figures under Demo activity are independent examples.
- **Quick add** creates session-only expenses, income and bills. Use Reset demo to restore the examples.
- **Navigation** includes a collapsible sidebar, mobile bottom bar, Ctrl+K page search, notifications, profile menu and module previews.

- **Live calculations** use integer paise to preserve precision and validate inputs before subtraction.
- **Responsive layouts** support desktop and mobile screens with light and dark themes.
- **Saved plans** support creation, updates, copies, deletion and JSON restore.
- **Development checks** cover calculation boundaries, API health and PostgreSQL constraints.

## Technology and scope

| Layer | Implementation |
| --- | --- |
| Interface | React, TypeScript, Tailwind CSS and Vite |
| Server | Node.js and Express serving the web app and `GET /api/health` |
| Data model | 19 application tables, Prisma and disk-backed PGlite |
| Verification | Node.js test runner and TypeScript build checks |

The current release is a local planner. Persistent accounts, expense history, recurring bills and reminders are planned. The API health indicator checks server availability only.

## Run locally

Install Node.js 24 and extract the entire ZIP. On Windows, double-click **START-GEN-B.cmd**. The source ZIP needs internet on first run. The prebuilt Windows ZIP includes portable.cjs and dist and skips npm entirely. Extract it into a fresh folder. For source edits use the commands below. Close the server with Ctrl+C. On any platform, run these commands from the folder containing package.json.

```sh
npm ci
npm run check
npm start
```

Visit http://127.0.0.1:4173. Edit the three amounts without commas. Reset example restores the sample. Unsaved edits reset on refresh. Use Saved plans to import older browser data and download private backups. The API online indicator checks only the server. No sign-in, bank connection or permanent ledger is active.

Run npm run build after source changes. npm test starts a temporary Express listener and temporary PostgreSQL engines in memory and on disk. The test database is discarded. No external database credentials are needed.
