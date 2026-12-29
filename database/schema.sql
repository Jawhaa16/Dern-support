PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  phone TEXT,
  role TEXT NOT NULL CHECK(role IN ('individual','business','technician','inventory','manager')),
  is_active INTEGER NOT NULL DEFAULT 1 CHECK(is_active IN (0,1)),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS customers (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL UNIQUE,
  customer_type TEXT NOT NULL CHECK(customer_type IN ('individual','business')),
  company_name TEXT,
  contact_person TEXT,
  address TEXT,
  district TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS support_requests (
  id INTEGER PRIMARY KEY,
  request_number TEXT NOT NULL UNIQUE,
  customer_id INTEGER NOT NULL,
  device_type TEXT NOT NULL,
  manufacturer TEXT,
  model TEXT,
  operating_system TEXT,
  problem_category TEXT NOT NULL,
  problem_description TEXT NOT NULL,
  troubleshooting_steps TEXT,
  service_method TEXT NOT NULL CHECK(service_method IN ('branch_dropoff','courier','onsite')),
  branch TEXT,
  service_address TEXT,
  district TEXT,
  priority TEXT NOT NULL DEFAULT 'Medium' CHECK(priority IN ('Low','Medium','High','Urgent')),
  status TEXT NOT NULL DEFAULT 'Submitted' CHECK(status IN ('Submitted','Scheduled','Diagnosing','Awaiting Quote Approval','Approved','In Repair','Waiting for Parts','Completed','Cancelled')),
  source_article_id INTEGER,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY(customer_id) REFERENCES customers(id) ON DELETE RESTRICT,
  FOREIGN KEY(source_article_id) REFERENCES articles(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS appointments (
  id INTEGER PRIMARY KEY,
  request_id INTEGER NOT NULL,
  technician_id INTEGER,
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  location TEXT,
  status TEXT NOT NULL DEFAULT 'Pending' CHECK(status IN ('Pending','Confirmed','Completed','Cancelled','Rescheduled')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY(request_id) REFERENCES support_requests(id) ON DELETE CASCADE,
  FOREIGN KEY(technician_id) REFERENCES users(id) ON DELETE SET NULL,
  CHECK(end_time > start_time)
);

CREATE TABLE IF NOT EXISTS jobs (
  id INTEGER PRIMARY KEY,
  request_id INTEGER NOT NULL UNIQUE,
  technician_id INTEGER,
  appointment_id INTEGER,
  priority TEXT NOT NULL DEFAULT 'Medium' CHECK(priority IN ('Low','Medium','High','Urgent')),
  urgency INTEGER NOT NULL DEFAULT 1 CHECK(urgency BETWEEN 1 AND 3),
  impact INTEGER NOT NULL DEFAULT 1 CHECK(impact BETWEEN 1 AND 2),
  manual_priority_rank INTEGER,
  priority_reason TEXT,
  priority_updated_by INTEGER,
  priority_updated_at TEXT,
  diagnosis TEXT,
  repair_notes TEXT,
  status TEXT NOT NULL DEFAULT 'New' CHECK(status IN ('New','Assigned','Scheduled','Diagnosing','Awaiting Parts','Awaiting Quote','Awaiting Approval','In Repair','Completed','Cancelled')),
  started_at TEXT,
  completed_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY(request_id) REFERENCES support_requests(id) ON DELETE RESTRICT,
  FOREIGN KEY(technician_id) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY(appointment_id) REFERENCES appointments(id) ON DELETE SET NULL,
  FOREIGN KEY(priority_updated_by) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS quotes (
  id INTEGER PRIMARY KEY,
  job_id INTEGER NOT NULL,
  version_number INTEGER NOT NULL DEFAULT 1,
  diagnosis TEXT,
  labour_cost INTEGER NOT NULL DEFAULT 0 CHECK(labour_cost >= 0),
  total_amount INTEGER NOT NULL DEFAULT 0 CHECK(total_amount >= 0),
  status TEXT NOT NULL DEFAULT 'Draft' CHECK(status IN ('Draft','Sent','Approved','Rejected','Superseded')),
  created_by INTEGER NOT NULL,
  issued_at TEXT,
  decided_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY(job_id) REFERENCES jobs(id) ON DELETE RESTRICT,
  FOREIGN KEY(created_by) REFERENCES users(id) ON DELETE RESTRICT,
  UNIQUE(job_id, version_number)
);

CREATE TABLE IF NOT EXISTS quote_items (
  id INTEGER PRIMARY KEY,
  quote_id INTEGER NOT NULL,
  part_id INTEGER,
  description TEXT NOT NULL,
  quantity INTEGER NOT NULL CHECK(quantity > 0),
  unit_price INTEGER NOT NULL CHECK(unit_price >= 0),
  FOREIGN KEY(quote_id) REFERENCES quotes(id) ON DELETE CASCADE,
  FOREIGN KEY(part_id) REFERENCES parts(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS parts (
  id INTEGER PRIMARY KEY,
  sku TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT,
  unit_price INTEGER NOT NULL CHECK(unit_price >= 0),
  physical_stock INTEGER NOT NULL DEFAULT 0 CHECK(physical_stock >= 0),
  minimum_stock INTEGER NOT NULL DEFAULT 0 CHECK(minimum_stock >= 0),
  storage_location TEXT,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK(is_active IN (0,1)),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS job_parts (
  id INTEGER PRIMARY KEY,
  job_id INTEGER NOT NULL,
  part_id INTEGER NOT NULL,
  quote_item_id INTEGER,
  quantity INTEGER NOT NULL CHECK(quantity > 0),
  status TEXT NOT NULL DEFAULT 'reserved' CHECK(status IN ('reserved','used','released')),
  reserved_at TEXT NOT NULL DEFAULT (datetime('now')),
  used_at TEXT,
  released_at TEXT,
  FOREIGN KEY(job_id) REFERENCES jobs(id) ON DELETE RESTRICT,
  FOREIGN KEY(part_id) REFERENCES parts(id) ON DELETE RESTRICT,
  FOREIGN KEY(quote_item_id) REFERENCES quote_items(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS feedback (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL,
  job_id INTEGER NOT NULL UNIQUE,
  rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
  comments TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY(customer_id) REFERENCES customers(id) ON DELETE RESTRICT,
  FOREIGN KEY(job_id) REFERENCES jobs(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS articles (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK(category IN ('Hardware','Software','Network','Operating System')),
  description TEXT,
  symptoms TEXT,
  possible_causes TEXT,
  expected_result TEXT,
  author_id INTEGER,
  is_published INTEGER NOT NULL DEFAULT 1 CHECK(is_published IN (0,1)),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY(author_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS article_steps (
  id INTEGER PRIMARY KEY,
  article_id INTEGER NOT NULL,
  step_number INTEGER NOT NULL CHECK(step_number > 0),
  instruction TEXT NOT NULL,
  FOREIGN KEY(article_id) REFERENCES articles(id) ON DELETE CASCADE,
  UNIQUE(article_id, step_number)
);

CREATE TABLE IF NOT EXISTS article_feedback (
  id INTEGER PRIMARY KEY,
  article_id INTEGER NOT NULL,
  user_id INTEGER,
  is_helpful INTEGER NOT NULL CHECK(is_helpful IN (0,1)),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY(article_id) REFERENCES articles(id) ON DELETE CASCADE,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS stock_movements (
  id INTEGER PRIMARY KEY,
  part_id INTEGER NOT NULL,
  job_id INTEGER,
  movement_type TEXT NOT NULL CHECK(movement_type IN ('receive','adjust','reserve','release','consume','archive')),
  quantity INTEGER NOT NULL,
  reason TEXT NOT NULL,
  performed_by INTEGER,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY(part_id) REFERENCES parts(id) ON DELETE RESTRICT,
  FOREIGN KEY(job_id) REFERENCES jobs(id) ON DELETE SET NULL,
  FOREIGN KEY(performed_by) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS request_history (
  id INTEGER PRIMARY KEY,
  request_id INTEGER NOT NULL,
  previous_status TEXT,
  new_status TEXT NOT NULL,
  changed_by INTEGER,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY(request_id) REFERENCES support_requests(id) ON DELETE CASCADE,
  FOREIGN KEY(changed_by) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS notifications (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read INTEGER NOT NULL DEFAULT 0 CHECK(is_read IN (0,1)),
  dedupe_key TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_requests_customer ON support_requests(customer_id);
CREATE INDEX IF NOT EXISTS idx_requests_status ON support_requests(status);
CREATE INDEX IF NOT EXISTS idx_requests_number ON support_requests(request_number);
CREATE INDEX IF NOT EXISTS idx_appointments_request ON appointments(request_id);
CREATE INDEX IF NOT EXISTS idx_appointments_technician_time ON appointments(technician_id, start_time, end_time);
CREATE INDEX IF NOT EXISTS idx_jobs_request ON jobs(request_id);
CREATE INDEX IF NOT EXISTS idx_jobs_technician ON jobs(technician_id);
CREATE INDEX IF NOT EXISTS idx_parts_sku ON parts(sku);
CREATE INDEX IF NOT EXISTS idx_stock_movements_part ON stock_movements(part_id);
CREATE INDEX IF NOT EXISTS idx_request_history_request ON request_history(request_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, is_read);
