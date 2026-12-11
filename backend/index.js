const express = require('express');
const cors = require('cors');
const { db, DEFAULT_USER_EMAIL, resetDatabaseToDefaults } = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;

const VALID_PERIODS = new Set([7, 14, 28]);
const VALID_PHASES = new Set(['focus', 'short_break', 'long_break']);

app.use(cors());
app.use(express.json());

function parseJsonArray(raw) {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function serializeSchedule(row) {
  return {
    id: row.id,
    subject: row.subject,
    start: row.start,
    end: row.end,
    focus: row.focus,
    shortBreak: row.shortBreak,
    longBreak: row.longBreak,
    allowed: parseJsonArray(row.allowed),
    created_at: row.created_at,
  };
}

function serializeUserState(userRow, scheduleRows) {
  return {
    loggedIn: Boolean(userRow.logged_in),
    email: userRow.email,
    streak: userRow.streak,
    bestStreak: userRow.best_streak,
    freezes: userRow.freezes,
    completedToday: Boolean(userRow.completed_today),
    periodDays: userRow.period_days,
    defaultAllowed: parseJsonArray(userRow.default_allowed),
    schedules: scheduleRows.map(serializeSchedule),
  };
}

function getActiveUser() {
  const loggedIn = db.prepare('SELECT * FROM users WHERE logged_in = 1 ORDER BY id DESC LIMIT 1').get();
  if (loggedIn) return loggedIn;
  return (
    db.prepare('SELECT * FROM users WHERE email = ?').get(DEFAULT_USER_EMAIL) ||
    db.prepare('SELECT * FROM users ORDER BY id ASC LIMIT 1').get()
  );
}

function getAllSchedules() {
  return db.prepare('SELECT * FROM items ORDER BY created_at DESC, id DESC').all();
}

function parsePositiveId(rawId) {
  const id = Number(rawId);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function validateSchedulePayload(body, existing = null) {
  const rawSubject =
    typeof body.subject === 'string'
      ? body.subject
      : typeof body.title === 'string'
        ? body.title
        : existing?.subject;

  const subject = typeof rawSubject === 'string' ? rawSubject.trim() : '';
  if (!subject) {
    return { error: 'subject is required and must be a non-empty string' };
  }

  const start =
    typeof body.start === 'string' && body.start.trim()
      ? body.start.trim()
      : existing?.start || '09:00';
  const end =
    typeof body.end === 'string' && body.end.trim()
      ? body.end.trim()
      : existing?.end || '10:50';

  const focus = body.focus !== undefined ? Number(body.focus) : existing?.focus ?? 25;
  const shortBreak =
    body.shortBreak !== undefined ? Number(body.shortBreak) : existing?.shortBreak ?? 5;
  const longBreak =
    body.longBreak !== undefined ? Number(body.longBreak) : existing?.longBreak ?? 15;

  if (
    !Number.isFinite(focus) || focus <= 0 ||
    !Number.isFinite(shortBreak) || shortBreak < 0 ||
    !Number.isFinite(longBreak) || longBreak < 0
  ) {
    return { error: 'focus, shortBreak, and longBreak must be valid numbers' };
  }

  if (body.allowed !== undefined && !Array.isArray(body.allowed)) {
    return { error: 'allowed must be an array of app IDs' };
  }

  const allowed = Array.isArray(body.allowed)
    ? body.allowed.filter((entry) => typeof entry === 'string')
    : existing
      ? parseJsonArray(existing.allowed)
      : [];

  return {
    data: {
      subject,
      start,
      end,
      focus: Math.round(focus),
      shortBreak: Math.round(shortBreak),
      longBreak: Math.round(longBreak),
      allowed: JSON.stringify(allowed),
    },
  };
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// Apps catalog
app.get('/api/apps', (_req, res) => {
  const apps = db.prepare('SELECT id, name, icon FROM apps ORDER BY rowid ASC').all();
  res.json(apps);
});

// Auth endpoints
app.post('/api/auth/login', (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  if (!email) {
    return res.status(400).json({ error: 'email is required' });
  }

  let user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user) {
    const info = db
      .prepare('INSERT INTO users (email, logged_in) VALUES (?, 1)')
      .run(email);
    user = db.prepare('SELECT * FROM users WHERE id = ?').get(info.lastInsertRowid);
  } else {
    db.prepare('UPDATE users SET logged_in = 0 WHERE id != ?').run(user.id);
    db.prepare('UPDATE users SET logged_in = 1, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(user.id);
    user = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id);
  }

  return res.json(serializeUserState(user, getAllSchedules()));
});

app.post('/api/auth/logout', (_req, res) => {
  db.prepare('UPDATE users SET logged_in = 0, updated_at = CURRENT_TIMESTAMP').run();
  const user = getActiveUser();
  return res.json(serializeUserState(user, getAllSchedules()));
});

// Full app state & settings
app.get('/api/state', (_req, res) => {
  const user = getActiveUser();
  return res.json(serializeUserState(user, getAllSchedules()));
});

app.patch('/api/state', (req, res) => {
  const user = getActiveUser();
  const body = req.body || {};

  let nextPeriod = user.period_days;
  if (body.periodDays !== undefined) {
    const period = Number(body.periodDays);
    if (!VALID_PERIODS.has(period)) {
      return res.status(400).json({ error: 'periodDays must be 7, 14, or 28' });
    }
    nextPeriod = period;
  }

  let nextAllowed = user.default_allowed;
  if (body.defaultAllowed !== undefined) {
    if (!Array.isArray(body.defaultAllowed)) {
      return res.status(400).json({ error: 'defaultAllowed must be an array of app IDs' });
    }
    nextAllowed = JSON.stringify(body.defaultAllowed.filter((id) => typeof id === 'string'));
  }

  db.prepare(`
    UPDATE users
    SET period_days = ?, default_allowed = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(nextPeriod, nextAllowed, user.id);

  const updatedUser = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id);
  return res.json(serializeUserState(updatedUser, getAllSchedules()));
});

app.put('/api/allowlist', (req, res) => {
  if (!Array.isArray(req.body?.defaultAllowed)) {
    return res.status(400).json({ error: 'defaultAllowed must be an array of app IDs' });
  }
  const user = getActiveUser();
  const cleaned = req.body.defaultAllowed.filter((id) => typeof id === 'string');

  db.prepare(`
    UPDATE users SET default_allowed = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?
  `).run(JSON.stringify(cleaned), user.id);

  return res.json({ defaultAllowed: cleaned });
});

app.post('/api/state/reset', (_req, res) => {
  resetDatabaseToDefaults();
  const user = getActiveUser();
  return res.json(serializeUserState(user, getAllSchedules()));
});

// Study schedules CRUD (available at both /api/items and /api/schedules)
function handleListSchedules(_req, res) {
  res.json(getAllSchedules().map(serializeSchedule));
}

function handleCreateSchedule(req, res) {
  const result = validateSchedulePayload(req.body || {});
  if (result.error) {
    return res.status(400).json({ error: result.error });
  }

  const info = db
    .prepare(`
      INSERT INTO items (subject, start, end, focus, shortBreak, longBreak, allowed)
      VALUES (@subject, @start, @end, @focus, @shortBreak, @longBreak, @allowed)
    `)
    .run(result.data);

  const created = db.prepare('SELECT * FROM items WHERE id = ?').get(info.lastInsertRowid);
  return res.status(201).json(serializeSchedule(created));
}

function handleUpdateSchedule(req, res) {
  const id = parsePositiveId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid schedule ID' });

  const existing = db.prepare('SELECT * FROM items WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Schedule not found' });

  const result = validateSchedulePayload(req.body || {}, existing);
  if (result.error) return res.status(400).json({ error: result.error });

  db.prepare(`
    UPDATE items
    SET subject = @subject, start = @start, end = @end,
        focus = @focus, shortBreak = @shortBreak, longBreak = @longBreak, allowed = @allowed
    WHERE id = @id
  `).run({ id, ...result.data });

  const updated = db.prepare('SELECT * FROM items WHERE id = ?').get(id);
  return res.json(serializeSchedule(updated));
}

function handleDeleteSchedule(req, res) {
  const id = parsePositiveId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid item ID' });

  const info = db.prepare('DELETE FROM items WHERE id = ?').run(id);
  if (info.changes === 0) return res.status(404).json({ error: 'Item not found' });
  return res.json({ deleted: true, id });
}

for (const basePath of ['/api/items', '/api/schedules']) {
  app.get(basePath, handleListSchedules);
  app.post(basePath, handleCreateSchedule);
  app.put(`${basePath}/:id`, handleUpdateSchedule);
  app.patch(`${basePath}/:id`, handleUpdateSchedule);
  app.delete(`${basePath}/:id`, handleDeleteSchedule);
}

// Study sessions lifecycle
app.get('/api/sessions', (_req, res) => {
  const rows = db.prepare('SELECT * FROM sessions ORDER BY started_at DESC, id DESC').all();
  res.json(rows);
});

app.post('/api/sessions/start', (req, res) => {
  const scheduleId = parsePositiveId(req.body?.scheduleId);
  if (!scheduleId) {
    return res.status(400).json({ error: 'Valid scheduleId is required' });
  }

  const schedule = db.prepare('SELECT * FROM items WHERE id = ?').get(scheduleId);
  if (!schedule) {
    return res.status(404).json({ error: 'Schedule not found' });
  }

  if (Array.isArray(req.body?.allowed)) {
    const cleaned = req.body.allowed.filter((id) => typeof id === 'string');
    db.prepare('UPDATE items SET allowed = ? WHERE id = ?').run(JSON.stringify(cleaned), scheduleId);
  }

  const updatedSchedule = db.prepare('SELECT * FROM items WHERE id = ?').get(scheduleId);
  const info = db
    .prepare(`
      INSERT INTO sessions (schedule_id, subject, phase, status, focus_minutes)
      VALUES (?, ?, 'focus', 'active', ?)
    `)
    .run(scheduleId, updatedSchedule.subject, updatedSchedule.focus);

  const session = db.prepare('SELECT * FROM sessions WHERE id = ?').get(info.lastInsertRowid);
  return res.status(201).json({
    session,
    schedule: serializeSchedule(updatedSchedule),
  });
});

app.patch('/api/sessions/:id/phase', (req, res) => {
  const id = parsePositiveId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid session ID' });

  const phase = req.body?.phase;
  if (!VALID_PHASES.has(phase)) {
    return res.status(400).json({ error: 'phase must be focus, short_break, or long_break' });
  }

  const existing = db.prepare('SELECT * FROM sessions WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Session not found' });

  db.prepare('UPDATE sessions SET phase = ? WHERE id = ?').run(phase, id);
  return res.json(db.prepare('SELECT * FROM sessions WHERE id = ?').get(id));
});

app.post('/api/sessions/:id/complete', (req, res) => {
  const id = parsePositiveId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid session ID' });

  const existing = db.prepare('SELECT * FROM sessions WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Session not found' });

  const user = getActiveUser();

  const result = db.transaction(() => {
    db.prepare(`
      UPDATE sessions SET status = 'completed', ended_at = CURRENT_TIMESTAMP WHERE id = ?
    `).run(id);

    const firstToday = !user.completed_today;
    const nextStreak = firstToday ? user.streak + 1 : user.streak;
    const nextBest = Math.max(user.best_streak, nextStreak);
    const nextFreezes =
      firstToday && nextStreak % 7 === 0 ? user.freezes + 1 : user.freezes;

    db.prepare(`
      UPDATE users
      SET completed_today = 1, streak = ?, best_streak = ?, freezes = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(nextStreak, nextBest, nextFreezes, user.id);

    return {
      session: db.prepare('SELECT * FROM sessions WHERE id = ?').get(id),
      user: db.prepare('SELECT * FROM users WHERE id = ?').get(user.id),
    };
  })();

  return res.json({
    session: result.session,
    state: serializeUserState(result.user, getAllSchedules()),
  });
});

app.post('/api/sessions/:id/abandon', (req, res) => {
  const id = parsePositiveId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid session ID' });

  const existing = db.prepare('SELECT * FROM sessions WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Session not found' });

  db.prepare(`
    UPDATE sessions SET status = 'abandoned', ended_at = CURRENT_TIMESTAMP WHERE id = ?
  `).run(id);

  return res.json(db.prepare('SELECT * FROM sessions WHERE id = ?').get(id));
});

app.listen(PORT, () => {
  console.log(`Backend server listening on http://localhost:${PORT}`);
});
