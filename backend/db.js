const path = require('path');
const Database = require('better-sqlite3');

const dbPath = path.join(__dirname, 'database.sqlite');
const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

const DEFAULT_USER_EMAIL = 'alex.student@uni.edu';
const DEFAULT_ALLOWED_APPS = ['calc', 'notes', 'pdf', 'anki'];

const DEFAULT_APPS = [
  { id: 'calc', name: 'Calculator', icon: '🧮' },
  { id: 'notes', name: 'Notes / Docs', icon: '📝' },
  { id: 'pdf', name: 'PDF Reader', icon: '📄' },
  { id: 'anki', name: 'Anki Flashcards', icon: '🗂️' },
  { id: 'insta', name: 'Instagram', icon: '📸' },
  { id: 'yt', name: 'YouTube', icon: '▶️' },
  { id: 'tiktok', name: 'TikTok', icon: '🎵' },
  { id: 'discord', name: 'Discord', icon: '💬' },
  { id: 'reddit', name: 'Reddit', icon: '👽' },
];

const DEFAULT_SCHEDULES = [
  {
    subject: 'Physics — Past Papers',
    start: '09:00',
    end: '10:50',
    focus: 50,
    shortBreak: 10,
    longBreak: 15,
    allowed: JSON.stringify(['calc', 'pdf', 'notes']),
  },
  {
    subject: 'Calculus II — Problem Set',
    start: '14:00',
    end: '15:30',
    focus: 25,
    shortBreak: 5,
    longBreak: 15,
    allowed: JSON.stringify(['calc', 'notes']),
  },
  {
    subject: 'Biology — Anki Review',
    start: '18:00',
    end: '19:00',
    focus: 50,
    shortBreak: 10,
    longBreak: 15,
    allowed: JSON.stringify(['anki', 'notes']),
  },
];

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    logged_in INTEGER NOT NULL DEFAULT 0,
    streak INTEGER NOT NULL DEFAULT 6,
    best_streak INTEGER NOT NULL DEFAULT 9,
    freezes INTEGER NOT NULL DEFAULT 1,
    completed_today INTEGER NOT NULL DEFAULT 0,
    period_days INTEGER NOT NULL DEFAULT 7,
    default_allowed TEXT NOT NULL DEFAULT '["calc","notes","pdf","anki"]',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS apps (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    icon TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    subject TEXT NOT NULL,
    start TEXT NOT NULL DEFAULT '09:00',
    end TEXT NOT NULL DEFAULT '10:50',
    focus INTEGER NOT NULL DEFAULT 25,
    shortBreak INTEGER NOT NULL DEFAULT 5,
    longBreak INTEGER NOT NULL DEFAULT 15,
    allowed TEXT NOT NULL DEFAULT '[]',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    schedule_id INTEGER REFERENCES items(id) ON DELETE SET NULL,
    subject TEXT NOT NULL,
    phase TEXT NOT NULL DEFAULT 'focus',
    status TEXT NOT NULL DEFAULT 'active',
    focus_minutes INTEGER NOT NULL DEFAULT 25,
    started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    ended_at DATETIME
  );
`);

function seedApps() {
  const { count } = db.prepare('SELECT COUNT(*) AS count FROM apps').get();
  if (count > 0) return;

  const insert = db.prepare('INSERT INTO apps (id, name, icon) VALUES (@id, @name, @icon)');
  db.transaction((rows) => {
    for (const row of rows) insert.run(row);
  })(DEFAULT_APPS);
}

function seedUsers() {
  const { count } = db.prepare('SELECT COUNT(*) AS count FROM users').get();
  if (count > 0) return;

  db.prepare(`
    INSERT INTO users (email, logged_in, streak, best_streak, freezes, completed_today, period_days, default_allowed)
    VALUES (?, 0, 6, 9, 1, 0, 7, ?)
  `).run(DEFAULT_USER_EMAIL, JSON.stringify(DEFAULT_ALLOWED_APPS));
}

function seedSchedules() {
  const { count } = db.prepare('SELECT COUNT(*) AS count FROM items').get();
  if (count > 0) return;

  const insert = db.prepare(`
    INSERT INTO items (subject, start, end, focus, shortBreak, longBreak, allowed)
    VALUES (@subject, @start, @end, @focus, @shortBreak, @longBreak, @allowed)
  `);
  db.transaction((rows) => {
    for (const row of rows) insert.run(row);
  })(DEFAULT_SCHEDULES);
}

function resetDatabaseToDefaults() {
  db.transaction(() => {
    db.prepare('DELETE FROM sessions').run();
    db.prepare('DELETE FROM items').run();
    db.prepare('DELETE FROM users').run();
    seedUsers();
    seedSchedules();
  })();
}

seedApps();
seedUsers();
seedSchedules();

module.exports = {
  db,
  DEFAULT_USER_EMAIL,
  DEFAULT_ALLOWED_APPS,
  resetDatabaseToDefaults,
};
