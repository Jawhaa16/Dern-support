# V2 Чанелжлог

## 7.1 Сайжруулах шаардлага

| ID | V1 асуудал | V2 засвар | FR/NFR | Файл | Тест | Үр дүн | Хязгаар |
|---|---|---|---|---|---|---|---|
| V2-01 | Customer dashboard-д static 67%, 155,000₮, DS-1042 гарч байв | Хоосон, ачаалж буй, алдаатай төлөв; бодит request/appointment/quote API state | FR01-FR07, NFR | `client/src/pages/Pages.jsx` | Browser customer dashboard | Тэнцсэн, static value арилсан | Хэрэв API алдаатай бол серверийн алдааг харуулна |
| V2-02 | Repair tracking сонгогдоогүй хүсэлтээр static detail гарч байв | Сонгосон request ID-ийн detail/history/quote харуулдаг болгов | FR02-FR06 | `client/src/pages/Pages.jsx` | Browser repair tracking | Тэнцсэн | Full PDF print/layout нэмэгдээгүй |
| V2-03 | Technician table static job гарч, polling алга байв | `/api/jobs/my-jobs` API, 15 секунд sync, live table | FT08, FT09, IT03 | `server/routes/jobRoutes.js`, `client/src/pages/Pages.jsx` | Browser technician | Тэнцсэн | Detail modal/action хэсэг бүрэн automation-гүй |
| V2-04 | Job priority server score алга | `urgency*4 + impact*3 + min(waitingDays,5)` сервер utility | FT09, UT01 | `server/utils/priority.js` | UT01 unit tests | Тэнцсэн, 23 жишээ | Median waiting requires live timestamps |
| V2-05 | Stock status exact minimum нь одоогүй эсвэл тус бүр өөр | Нэг shared helper; available=physical-reserved, exact minimum→normal | UT04, IT05 | `server/utils/inventory.js`, `server/routes/inventoryRoutes.js` | UT04 unit tests | Тэнцсэн | UI receive/edit automation бүрэн бус |
| V2-06 | Low-stock notification давтаж үүсэх эрсдэл | dedupe_key+low-stock sync | IT05 | `server/scripts/migrate-v2.js`, `server/routes/inventoryRoutes.js` | Code + unit boundary | Бүдүүлэгшүүлсэн | Notification level integration browser automation хийгдээгүй |
| V2-07 | Quote approve давхар хийгдэж нөөц давхар нөлөөлөх эрсдэл | Sent/latest/quote_item job_part status transaction шалгалт | UT02, UT04 | `server/routes/quoteRoutes.js` | Syntax/API test | Тэнцээгүй: зөвшөөрөх end-to-end browser test хийгдээгүй | Concurrent browser test шаардлагатай |
| V2-08 | 375/768 manager/technician layout-д overflow эрсдэл | `overflow-x:hidden`, table-wrap, report filter and responsive CSS | CT03, CT04 | `client/src/styles/global.css` | Browser widths | Тэнцсэн technician/manager 360-1440 | Бусад 9 хуудас бүх хэмжээнд бүрэн automation-гүй |
| V2-09 | Manager static chart values | Report API data, date filter, live request/status/repair/satisfaction/location calls | Manager reports | `server/routes/reportRoutes.js`, `client/src/pages/Pages.jsx` | Browser manager | Тэнцсэн live values | CSV export/print бүрэн automation-гүй |

## 7.2 Интерфейс

- Reusable `PageHeader`, `EmptyState`, `StatusBadge`, `ConfirmDialog`, `usePolling` нэмсэн.
- Customer dashboard, repair tracking, technician, inventory, manager талбар live/loading/empty/error state-ийг хамарсан.
- 375/768/360/390/1024/1440 ширхэгэд technician/manager overflow шалгасан.

## 7.3 Үйл ажиллагаа

- Support request controlled form: server request+appointment API руу 201/201 явуулж, DS-1309 хадгалсныг батласан.
- Axios `toLowerCase` bug зассан.
- Job `urgency/impact/manual_priority_rank/priority_reason` migration-ийг live DB-д preserve горимаар хэрэгжүүлсэн.
- Stock exact threshold helper and low-stock notification dedupe нэмсэн.

## 7.4 Өмнөх ба дараах харьцуулалт

- Өмнө: static/incorrect table and 67%/155,000 preview.
- Дараа: live API/selected request/empty state/real totals.
- Дараа хийх: customer/technician/manager full action automation, quote stock concurrent test, feedback duplicate browser test, knowledge unresolved transfer, CSV export.

## 7.5 Дахин туршилт

- Дахин турших: `npm --prefix client run build`, `npm --prefix client run lint`, `npm --prefix server test`, `curl http://localhost:5000/api/health`.
