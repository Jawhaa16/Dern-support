# Dern-Support SQLite ERD

```mermaid
erDiagram
  USERS ||--o| CUSTOMERS : owns
  CUSTOMERS ||--o{ SUPPORT_REQUESTS : creates
  SUPPORT_REQUESTS ||--o{ APPOINTMENTS : has
  USERS ||--o{ APPOINTMENTS : technician
  SUPPORT_REQUESTS ||--o| JOBS : generates
  USERS ||--o{ JOBS : technician
  APPOINTMENTS ||--o| JOBS : schedules
  JOBS ||--o{ QUOTES : has
  QUOTES ||--o{ QUOTE_ITEMS : contains
  PARTS ||--o{ QUOTE_ITEMS : selected_as
  JOBS ||--o{ JOB_PARTS : reserves
  PARTS ||--o{ JOB_PARTS : used_by
  QUOTE_ITEMS ||--o{ JOB_PARTS : maps
  CUSTOMERS ||--o{ FEEDBACK : gives
  JOBS ||--o| FEEDBACK : receives
  USERS ||--o{ ARTICLES : authors
  ARTICLES ||--o{ ARTICLE_STEPS : contains
  ARTICLES ||--o{ ARTICLE_FEEDBACK : receives
  USERS ||--o{ ARTICLE_FEEDBACK : submits
  PARTS ||--o{ STOCK_MOVEMENTS : changes
  JOBS ||--o{ STOCK_MOVEMENTS : context
  SUPPORT_REQUESTS ||--o{ REQUEST_HISTORY : tracks
  USERS ||--o{ NOTIFICATIONS : receives

  USERS { INTEGER id PK TEXT full_name TEXT email TEXT password_hash TEXT role }
  CUSTOMERS { INTEGER id PK INTEGER user_id FK TEXT customer_type }
  SUPPORT_REQUESTS { INTEGER id PK TEXT request_number UNIQUE INTEGER customer_id FK TEXT status }
  APPOINTMENTS { INTEGER id PK INTEGER request_id FK INTEGER technician_id FK TEXT start_time TEXT end_time TEXT status }
  JOBS { INTEGER id PK INTEGER request_id FK INTEGER technician_id FK TEXT status }
  QUOTES { INTEGER id PK INTEGER job_id FK INTEGER version_number INTEGER labour_cost INTEGER total_amount TEXT status }
  QUOTE_ITEMS { INTEGER id PK INTEGER quote_id FK INTEGER part_id FK INTEGER quantity INTEGER unit_price }
  PARTS { INTEGER id PK TEXT sku UNIQUE TEXT name INTEGER physical_stock INTEGER minimum_stock INTEGER is_active }
  JOB_PARTS { INTEGER id PK INTEGER job_id FK INTEGER part_id FK INTEGER quantity TEXT status }
  FEEDBACK { INTEGER id PK INTEGER customer_id FK INTEGER job_id FK INTEGER rating }
  ARTICLES { INTEGER id PK TEXT title TEXT category INTEGER is_published }
  ARTICLE_STEPS { INTEGER id PK INTEGER article_id FK INTEGER step_number TEXT instruction }
  ARTICLE_FEEDBACK { INTEGER id PK INTEGER article_id FK INTEGER user_id FK INTEGER is_helpful }
  STOCK_MOVEMENTS { INTEGER id PK INTEGER part_id FK INTEGER job_id FK TEXT movement_type INTEGER quantity }
  REQUEST_HISTORY { INTEGER id PK INTEGER request_id FK TEXT previous_status TEXT new_status }
  NOTIFICATIONS { INTEGER id PK INTEGER user_id FK TEXT title INTEGER is_read }
```
