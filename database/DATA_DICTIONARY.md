# Dern-Support SQLite Data Dictionary

| Table | Field | Data type | Key | Constraints | Purpose |
|---|---|---|---|---|---|
| users | id | INTEGER | PK | auto | User account identifier |
| users | full_name | TEXT | - | NOT NULL | User display name |
| users | email | TEXT | UNIQUE | NOT NULL | Login identifier |
| users | password_hash | TEXT | - | NOT NULL | bcrypt password hash |
| users | phone | TEXT | - | optional | Contact number |
| users | role | TEXT | - | customer/employee role check | Access role |
| users | is_active | INTEGER | - | 0 or 1 | Account status |
| customers | id | INTEGER | PK | auto | Customer profile identifier |
| customers | user_id | INTEGER | FK, UNIQUE | users(id) | Links customer profile to user |
| customers | customer_type | TEXT | - | individual/business | Customer category |
| support_requests | id | INTEGER | PK | auto | Internal request identifier |
| support_requests | request_number | TEXT | UNIQUE | NOT NULL | Human-readable DS number |
| support_requests | customer_id | INTEGER | FK | customers(id) | Request owner |
| support_requests | status | TEXT | - | defined status check | Current repair state |
| appointments | id | INTEGER | PK | auto | Appointment identifier |
| appointments | request_id | INTEGER | FK | support_requests(id) | Linked repair request |
| appointments | technician_id | INTEGER | FK | users(id) | Assigned technician |
| appointments | start_time | TEXT | - | ISO 8601 | Appointment start |
| appointments | end_time | TEXT | - | after start | Appointment end |
| jobs | id | INTEGER | PK | auto | Repair job identifier |
| jobs | request_id | INTEGER | FK, UNIQUE | support_requests(id) | One job per request |
| jobs | technician_id | INTEGER | FK | users(id) | Assigned technician |
| jobs | priority | TEXT | - | Low/Medium/High/Urgent | Job priority |
| quotes | id | INTEGER | PK | auto | Quotation identifier |
| quotes | job_id | INTEGER | FK | jobs(id) | Linked job |
| quotes | version_number | INTEGER | UNIQUE(job_id,version) | positive | Quotation revision |
| quotes | total_amount | INTEGER | - | >= 0 | Whole MNT total |
| quote_items | id | INTEGER | PK | auto | Quotation line identifier |
| quote_items | quantity | INTEGER | - | > 0 | Part quantity |
| parts | id | INTEGER | PK | auto | Spare part identifier |
| parts | sku | TEXT | UNIQUE | NOT NULL | Stock keeping unit |
| parts | physical_stock | INTEGER | - | >= 0 | Physical quantity |
| parts | minimum_stock | INTEGER | - | >= 0 | Low-stock threshold |
| job_parts | id | INTEGER | PK | auto | Job reserve record |
| job_parts | quantity | INTEGER | - | > 0 | Reserved quantity |
| job_parts | status | TEXT | - | reserved/used/released | Reservation state |
| feedback | id | INTEGER | PK | auto | Customer feedback identifier |
| feedback | job_id | INTEGER | FK, UNIQUE | jobs(id) | One feedback per job |
| feedback | rating | INTEGER | - | 1 to 5 | Satisfaction rating |
| articles | id | INTEGER | PK | auto | Knowledge article identifier |
| articles | category | TEXT | - | allowed category | Article category |
| articles | is_published | INTEGER | - | 0 or 1 | Publication state |
| article_steps | id | INTEGER | PK | auto | Article step identifier |
| article_feedback | id | INTEGER | PK | auto | Helpfulness vote identifier |
| stock_movements | id | INTEGER | PK | auto | Inventory transaction identifier |
| stock_movements | quantity | INTEGER | - | positive/negative adjustment | Movement quantity |
| request_history | id | INTEGER | PK | auto | Status history identifier |
| notifications | id | INTEGER | PK | auto | In-app notification identifier |
