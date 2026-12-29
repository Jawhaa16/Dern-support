const fs = require('fs');
const path = require('path');
const { db } = require('../config/db');

const migrate = db.transaction(() => {
  const jobColumns = db.prepare('PRAGMA table_info(jobs)').all().map((column) => column.name);
  if (!jobColumns.includes('urgency')) db.exec('ALTER TABLE jobs ADD COLUMN urgency INTEGER NOT NULL DEFAULT 1 CHECK(urgency BETWEEN 1 AND 3)');
  if (!jobColumns.includes('impact')) db.exec('ALTER TABLE jobs ADD COLUMN impact INTEGER NOT NULL DEFAULT 1 CHECK(impact BETWEEN 1 AND 2)');
  if (!jobColumns.includes('manual_priority_rank')) db.exec('ALTER TABLE jobs ADD COLUMN manual_priority_rank INTEGER');
  if (!jobColumns.includes('priority_reason')) db.exec('ALTER TABLE jobs ADD COLUMN priority_reason TEXT');
  if (!jobColumns.includes('priority_updated_by')) db.exec('ALTER TABLE jobs ADD COLUMN priority_updated_by INTEGER REFERENCES users(id) ON DELETE SET NULL');
  if (!jobColumns.includes('priority_updated_at')) db.exec('ALTER TABLE jobs ADD COLUMN priority_updated_at TEXT');

  const notificationColumns = db.prepare('PRAGMA table_info(notifications)').all().map((column) => column.name);
  if (!notificationColumns.includes('dedupe_key')) db.exec('ALTER TABLE notifications ADD COLUMN dedupe_key TEXT');

  db.exec('CREATE INDEX IF NOT EXISTS idx_jobs_priority ON jobs(priority, urgency, impact, manual_priority_rank);');
  db.exec('CREATE INDEX IF NOT EXISTS idx_notifications_dedupe ON notifications(dedupe_key);');

  db.prepare(`UPDATE jobs
    SET urgency = CASE WHEN priority='Urgent' THEN 3 WHEN priority='High' THEN 2 ELSE 1 END,
        impact = CASE WHEN priority='Urgent' THEN 2 WHEN priority='High' THEN 2 ELSE 1 END
    WHERE urgency=1 AND impact=1`).run();

  db.prepare(`CREATE TABLE IF NOT EXISTS migrations (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    applied_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`).run();

  db.prepare('INSERT OR IGNORE INTO migrations(name) VALUES (?)').run('v2_job_priority_and_notification_dedupe');
});

migrate();
console.log('V2 migration applied safely.');
db.close();
