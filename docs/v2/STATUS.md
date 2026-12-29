# V2 Implementation Status

## Baseline

- V1 git working tree: clean at `main`
- Git remote: `https://github.com/Jawhaa16/Dern-support.git`
- Technology: React/Vite/JavaScript, Express, better-sqlite3/SQLite
- Frontend build: passed; 2921 modules transformed
- Backend tests: 4 passed, 0 failed
- Health endpoint: passed; Express and SQLite connected
- PostgreSQL/`pg` dependency: not found in source/package dependencies

## Confirmed V1 Findings

- Customer dashboard contains hardcoded progress/quotation/appointment examples that can remain visible beside live or empty API results.
- Repair tracking contains an unrelated DS-1042 quotation block and static repair timeline when no valid selection exists.
- Axios mutation interceptor previously used `toLower()` instead of `toLowerCase()` and was fixed.
- Live support request and appointment submission is now verified; DS-1309 is a real SQLite example.
- Inventory status is calculated consistently in the main list using `available = physical - reserved`, but the UI still requires a single shared status implementation and stronger low-stock notification de-duplication.
- Job priority/status and some manager/technician UI records still contain static values and require a shared live API view.
- Mobile/tablet CSS requires overflow and modal/layout verification at 360, 375, 390, 768, 1024 and 1440px.

## Files Changed in V2 So Far

- `docs/v2/STATUS.md`

## Next Work

1. Add a non-destructive migration for job scheduling fields and technician sorting fields.
2. Create shared backend job prioritization and inventory status helpers.
3. Replace dashboard static example content with explicit loading/empty/live states.
4. Connect selected repair details and quotation actions to exact request IDs.
5. Improve technician list/board synchronization and modal behavior.
6. Add 375/768 overflow checks and responsive CSS fixes.
7. Expand isolated SQLite and API tests.
