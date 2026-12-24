# GEN B database guide · v0.4.0

## Start and update

Run one local instance at a time. Stop the previous window with Ctrl+C. Extract the full Windows ZIP to a new folder, including node_modules and db. Run START-GEN-B.cmd with Node.js 24 or later installed. The first start initializes embedded PostgreSQL and opens the browser once Prisma can query the plans table. Later launches use the same directory.

Windows normally stores the database in `%LOCALAPPDATA%\GEN-B\postgres`. Other systems default to `~/GEN-B/postgres`. Set GENB_DATA_DIR to an absolute folder to override it. Keep that folder outside the source tree and out of Git. Never open the same directory with two processes.

The server listens on 127.0.0.1 port 4173. This development version has one shared local owner and no authentication. Other people or programs with access to the local machine can access the plans. Use a private machine and sample amounts. Do not publish the API or expose it on a network.

## Bring over browser plans

Use the original browser profile and http://127.0.0.1:4173/#saved-plans. If older plans exist, click Import browser plans and confirm. The import preserves IDs and skips ones already in the database. It leaves the original browser data intact and records that the import completed. If needed, open v0.3.5 separately after stopping v0.4 to view the old copy. It will not reflect newer changes.

## Backup and recovery

1. Open Saved plans and download a JSON backup. It includes names, IDs, versions and amounts in plain text. Store it privately. Demo transactions and unsaved drafts are excluded.
2. To verify recovery, stop the server and point GENB_DATA_DIR to a new empty directory. Launch again. Choose Restore backup, select the JSON file and confirm. Compare names, counts and amounts.
3. Stop the test instance and remove the temporary environment override to return to the original database.

Restore accepts genb-plans-v1 files up to 5 MB and 10,000 plans. It validates the batch before writing and skips existing IDs, including plans edited after a backup. Use an empty target for an exact copy of saved amounts. JSON restores start new revision histories. This is a plan export, not a full database dump. Before upgrades, stop the app and copy the entire embedded data directory separately. Keep original data if startup fails.

## External PostgreSQL

For development with a separate PostgreSQL server, set GENB_DATABASE_URL in the server environment to a connection URL for a dedicated empty database. Grant schema creation and table access in that database. Never put credentials in source or a ZIP. When configured this mode takes precedence over GENB_DATA_DIR. It does not copy data automatically. Use the JSON export and restore flow to move plans. Unset the URL to return to the local database.

## Migration and API design

api/database.ts applies db/001.sql and db/002.sql in order inside one transaction, using the genb_migrations table and an exclusive lock. Start with an empty database. Do not apply the old standalone SQL manually. On failure the app stops without wiping data. Add future numbered migrations to the runner. Prisma models the actively used spending_plans table only. Avoid db push or reset on the full schema.

| Method and path | Result |
| --- | --- |
| GET /api/plans | Saved plans, newest first |
| GET /api/plans/:id | One plan |
| POST /api/plans | Create with name and values |
| PUT /api/plans/:id | Update with current revision |
| DELETE /api/plans/:id | Remove with current revision |
| GET /api/plans/backup | Download JSON |
| POST /api/plans/restore | Import without overwriting matching IDs |

Use application/json and X-GenB set to plans for writes. Values are three decimal INR strings ordered by balance, bills and reserve. The API validates input and stores exact integer paise. A stale revision returns 409. Reload and reopen before retrying. The database indexes owner and descending creation time. The dashboard’s demo ledger remains separate.
