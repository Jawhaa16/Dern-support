const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

const projectRoot = path.resolve(__dirname, '..', '..');
const configuredPath = process.env.DATABASE_PATH;
const databasePath = configuredPath
  ? path.resolve(projectRoot, configuredPath)
  : path.join(projectRoot, 'database', 'dern_support.db');

fs.mkdirSync(path.dirname(databasePath), { recursive: true });

const db = new Database(databasePath);
db.pragma('foreign_keys = ON');
db.pragma('journal_mode = WAL');
db.pragma('busy_timeout = 5000');

const schemaPath = path.join(projectRoot, 'database', 'schema.sql');
db.exec(fs.readFileSync(schemaPath, 'utf8'));

module.exports = { db, databasePath };
