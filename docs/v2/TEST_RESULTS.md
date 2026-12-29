# V2 Тестийн үр дүн

## Тестийн орчин

- Огноо: 2026-12-29
- OS: Linux
- Node: 22
- Frontend: React 19 + Vite
- Backend: Node 22 + Express 5
- Database: SQLite + better-sqlite3
- Live database: `database/dern_support.db`
- Temporary test database: Supertest suite-ийн test-api.db; test дууссаны дараа цэвэрлэгдсэн.

## Гүйцэтгэсэн тестүүд

| ID | Нэр | Команд | Орчин | Бодитоор ажигласан үр дүн | Төлөв | Нотолгоо |
|---|---|---|---|---|---|---|
| V2-B01 | React build | `npm --prefix client run build` | Live workspace | 2923 modules, build pass | Тэнцсэн | Command output |
| V2-B02 | Frontend lint | `npm --prefix client run lint` | Live workspace | Oxlint exit success; React ref/purity, exhaustive-deps, set-state-in-effect warnings үлдсэн | Тэнцсэн зөвлөлттэй | Terminal lint tail |
| V2-B03 | Backend unit/integration | `npm --prefix server test` | Temporary SQLite + live suite | 9 tests pass, 0 fail | Тэнцсэн | Terminal test output |
| V2-B04 | Health | `curl http://localhost:5000/api/health` | Live server | SQLite connected=true | Тэнцсэн | HTTP JSON |
| V2-B05 | UT01 score | `npm --prefix server test` | Node unit test | urgency 3 ×4 + impact 2×3 + waiting 7 capped 5 =23 | Тэнцсэн | v2.test.js |
| V2-B06 | UT04 stock | `npm --prefix server test` | Node unit test | 10-3=7; exact minimum=normal; below minimum=low; reserved=physical=fully reserved; 0=out | Тэнцсэн | v2.test.js |
| V2-B07-R | Customer repair tracking browser | Live browser `/customer/repairs` | Customer login, request table, selected request detail, history, and empty quote state rendered without page error | Тэнцсэн | Playwright browser result |
| V2-B07 | Support request browser | Browser customer login | Live browser | POST `/api/requests` 201, POST `/api/appointments` 201, redirect `/customer/repairs`, DS-1309 listed | Тэнцсэн | Browser network/result; DB query |
| V2-B08 | Live SQLite record | SQLite query | Live DB | DS-1309 Lenovo/ThinkPad/Live check, Pending appointment | Тэнцсэн | Database row |
| V2-B09 | Technician live page | Browser login technician | Live browser | `/technician/dashboard` live 6 jobs/3 in progress/3 completed and 6 API rows | Тэнцсэн | Browser snapshot |
| V2-B10 | Manager live page | Browser login manager | Live browser | 44 requests, 4 completed, 2.8 day average, live report API | Тэнцсэн | Browser snapshot |
| V2-B11 | Responsive technician | Browser 360/375/390/768/1024/1440 | Live browser | document scrollWidth <= clientWidth all widths | Тэнцсэн | Browser automation result |
| V2-B12 | Responsive manager | Browser 360/375/390/768/1024/1440 | Live browser | document scrollWidth <= clientWidth all widths | Тэнцсэн | Browser automation result |
| V2-S01 | Screenshot capture | Playwright | Live browser | 10 after screenshots saved | Тэнцсэн | `docs/v2/screenshots/after/` |
| V2-C01 | PostgreSQL dependency audit | source/package grep | Workspace | PostgreSQL/pg not found in source/package dependencies | Тэнцсэн | Workspace search |

## Ажиллуулаагүй/хязгаарлагдсан

| ID | Нэр | Шалтгаан |
|---|---|---|
| V2-E01 | Full 2-customer cross-role browser workflow | Энэ session-д хугацаагүй бүрэн automation-гүй; API ownership test хэсэгтэй байна |
| V2-E02 | Concurrent double quote approval | Хоёр client concurrent browser test хийгдээгүй; server status/job_part guard code байгаа |
| V2-E03 | CSV export browser test | UI export button бүрэн автоматаар хийгдээгүй |
| V2-E04 | Knowledge unresolved article transfer | Article feedback API байгаа ч browser form/transfer automation бүрэн хийгдээгүй |
| V2-E05 | Full 360/375/390/768/1024/1440 all nine pages | Technician/manager responsive automated; бүх 9 page бүрэн хэмжээгүй |
| V2-E06 | Before screenshots | V1-ийн өмнөх screenshot file-ийг before folder-д өөрийн context-гүй хуулж байхгүй; адил data/viewport-тай before file авалгүй ажиллуулаагүй |
