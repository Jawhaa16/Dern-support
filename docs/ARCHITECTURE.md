# Dern-Support Architecture

## System Architecture

```mermaid
flowchart LR
  UI[React + Vite] -->|Axios HTTP| API[Express REST API]
  API --> AUTH[Authentication and role middleware]
  API --> CTRL[Controllers and route business logic]
  CTRL --> DB[(better-sqlite3)]
  DB --> SQLITE[(database/dern_support.db)]
```

## Support Request Sequence

```mermaid
sequenceDiagram
  participant Customer
  participant React
  participant Express
  participant SQLite
  Customer->>React: Submit repair form
  React->>Express: POST /api/requests with cookies
  Express->>Express: Validate role and service method
  Express->>SQLite: BEGIN SQLite transaction
  Express->>SQLite: Insert support_requests
  Express->>SQLite: Insert request_history
  Express->>SQLite: Insert notification
  Express->>SQLite: COMMIT transaction
  Express-->>React: Created request response
  React-->>Customer: Confirmation and redirect
```

The frontend never opens the SQLite file directly. Axios uses credentials, and the Express server owns all database access.
