# Screenshot Guide

Дараах screenshots өгөгдлийн бодит source хэлбэрээр олно.

- Figure 7: `server/server.js` — Express middleware, health route and API mounting.
- Figure 8: `server/routes/` — route files and `server/controllers/authController.js`.
- Figure 9: Postman `/api/health` and `/api/auth/login` response.
- Figure 10: DB Browser for SQLite → `database/dern_support.db` → Tables list.
- Figure 11: `support_requests` table structure in SQLite Viewer.
- Figure 12: DS-1042 record and related users/jobs/quotes records.
- Figure 13: `docs/ARCHITECTURE.md` Mermaid architecture diagram.
- Figure 14: React support request form → POST network tab → SQLite support_requests record.

Additional screenshots:

- Authentication: login success and wrong credential response.
- Password hashing: `users.password_hash` in SQLite Viewer.
- Database connection: `server/config/db.js`.
- Foreign keys: `database/ERD.md` and SQLite `PRAGMA foreign_key_check` result.
- Axios: `client/src/services/api.js`.
- Data retrieval: Network tab `/api/requests` or `/api/reports/dashboard`.
- Technician assignment: `/technician/dashboard` or manager job action.
- Inventory: `/inventory` and `parts/job_parts/stock_movements` tables.
- Real dashboard: `/manager/dashboard` with manager report API values.

Commands:

```bash
npm run dev
npm --prefix server test
npm --prefix client run build
```
