# Development Verification

## Executed checks

- React `npm --prefix client run build`: passed.
- Backend syntax check for server, middleware, routes and controllers: passed.
- SQLite initialization: `database/dern_support.db` was created.
- PRAGMA check: foreign_keys = 1, journal_mode = WAL.
- Seed run: passed, repeated run remained safe.
- Seed counts: 24 users, 17 customers, 41 support requests, 25 appointments, 30 jobs, 20 quotes, 20 parts, 15 feedback, 10 articles, 20 stock movements.
- Supertest suite: 4 tests passed, 0 failed.
- Express health endpoint: returned `databaseConnected: true`.
- Demo customer login: returned HTTP 200 and HTTP-only/JWT cookies.
- Customer support request creation and ownership list: passed in temporary SQLite test database.
- Browser customer login: redirected successfully to `/customer/dashboard`.
- Browser support request workflow: `POST /api/requests` returned HTTP 201 and `POST /api/appointments` returned HTTP 201; the UI redirected to `/customer/repairs` and displayed the newly created request.
- Live SQLite persistence check: request `DS-1309` stored the submitted Lenovo ThinkPad model and problem description; its appointment was persisted with `Pending` status.
- Axios interceptor defect found and fixed: request method normalization used `toLower()` instead of `toLowerCase()`, which stopped mutation requests before they reached Express.
- Wrong login: returned HTTP 401.
- Protected `/api/parts`: returned HTTP 401 without login.

## Temporary test database

The test suite uses `database/test-api.db` and removes the test database and WAL/SHM files after execution.

## Remaining verification

The complete quote reservation, stock consume, end-to-end feedback and browser workflow require manual browser/Postman verification after role sessions are available.
