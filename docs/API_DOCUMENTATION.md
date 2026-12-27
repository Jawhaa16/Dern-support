# Dern-Support API Documentation

Base URL: `http://localhost:5000/api`

Authentication uses an HTTP-only JWT cookie plus an X-CSRF-Token header for unsafe requests.

## Health and Authentication

| Method | Endpoint | Role | Purpose |
|---|---|---|---|
| GET | `/health` | Public | Verify Express and SQLite |
| POST | `/auth/register` | Public | Register individual or business customer |
| POST | `/auth/login` | Public | Login and set secure cookies |
| POST | `/auth/logout` | Authenticated | Clear session cookies |
| GET | `/auth/me` | Authenticated | Retrieve current user |
| PUT | `/auth/profile` | Authenticated | Update profile |
| PUT | `/auth/password` | Authenticated | Change password |
| GET | `/users/technicians` | Manager/Employee | Retrieve technician accounts |

## Requests and Appointments

| Method | Endpoint | Purpose |
|---|---|---|
| GET/POST | `/requests` | List or create support requests |
| GET/PUT | `/requests/:id` | Retrieve or edit eligible request |
| PATCH | `/requests/:id/status` | Change request status |
| PATCH | `/requests/:id/cancel` | Cancel eligible request |
| GET | `/requests/:id/history` | Retrieve status history |
| GET/POST | `/appointments` | List or create appointments |
| GET | `/appointments/available` | Retrieve available appointment slots |
| GET | `/appointments/schedule` | Retrieve daily schedules |
| PATCH | `/appointments/:id/confirm` | Confirm an appointment |
| PATCH | `/appointments/:id/cancel` | Cancel an appointment |

## Jobs, Quotations and Inventory

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/jobs`, `/jobs/my-jobs` | List jobs |
| POST/PATCH | `/jobs` and job actions | Create, assign, update, diagnose and complete jobs |
| GET/POST/PUT | `/quotes` | Retrieve or revise quotations |
| POST | `/quotes/:id/send` | Send quotation |
| POST | `/quotes/:id/approve` | Approve quotation and reserve parts |
| POST | `/quotes/:id/reject` | Reject quotation |
| GET/POST/PUT | `/parts` | Search, create and edit parts |
| POST | `/parts/:id/receive` | Receive stock |
| POST | `/parts/:id/adjust` | Adjust stock with reason |
| POST | `/parts/:id/reserve|/release|/consume` | Manage job stock reservations |

## Additional APIs

Knowledge articles: `/articles`; feedback: `/feedback`; reports: `/reports/*`; notifications: `/notifications`.

## Example Responses

```json
{ "success": true, "message": "Support request created", "data": { "id": 42, "requestNumber": "DS-1234" } }
```

```json
{ "success": false, "message": "Authentication required" }
```

Common status codes: `200`, `201`, `400`, `401`, `403`, `404`, `409`, `422`, `500`.
