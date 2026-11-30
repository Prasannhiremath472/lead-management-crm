const crypto = require('crypto');

const newId = () => crypto.randomUUID();

const snake = (s) => s.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);
const camel = (s) => s.replace(/_([a-z0-9])/g, (_, c) => c.toUpperCase());

// Shallow key conversion snake_case -> camelCase for a DB row.
function camelizeRow(row) {
  const out = {};
  for (const key of Object.keys(row)) out[camel(key)] = row[key];
  return out;
}

const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const ok = (res, data, message = 'OK', status = 200, extra = {}) =>
  res.status(status).json({ success: true, message, data, ...extra });

// 'YYYY-MM-DD' for today (UTC).
const today = () => new Date().toISOString().slice(0, 10);
const addDays = (days) => new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);

// ISO datetime / Date -> 'YYYY-MM-DD HH:MM:SS' (UTC) for MySQL DATETIME.
function toMysqlDateTime(value) {
  if (value === null || value === undefined || value === '') return null;
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString().slice(0, 19).replace('T', ' ');
}

module.exports = { newId, snake, camel, camelizeRow, asyncHandler, ok, today, addDays, toMysqlDateTime };
