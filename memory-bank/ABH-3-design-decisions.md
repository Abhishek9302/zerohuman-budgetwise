# ABH-3 design decisions

## Architect phase summary

- Repo is currently near-empty; implement as a fresh monorepo rather than forcing frontend/backend into a flat root.
- Use integer minor-unit money storage everywhere.
- Persist transaction currency, exchange rate to base currency, and computed base amount at write time for stable reports.
- Seed default categories globally/system-side, allow user custom categories on top.
- Use JWT access tokens plus persisted refresh sessions table.
- Use aggregate endpoints for dashboard/reports instead of client-side rollups.
- Recurring transactions should be template-driven and materialized into real transactions by a backend generator.
- Password reset flow should be built API-first even if outbound email delivery is mocked or deferred.

## Proposed route groups

- auth
- accounts
- categories
- transactions
- budgets
- recurring-transactions
- goals
- dashboard
- reports
- settings

## Expected first vertical slice for Grunt

1. monorepo bootstrap
2. auth + protected app shell
3. accounts/categories/transactions CRUD
4. dashboard summary endpoint + dashboard UI

## Notes for Pedant

Verify:
- money math uses integers, not floats
- historical reports do not depend on current exchange rates
- recurring generation is idempotent
- filtering/pagination works on transaction lists
- mobile sidebar and command palette are usable
