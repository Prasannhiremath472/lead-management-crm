// Declarative resource layer: given a resource definition it produces validated, tenant-scoped,
// role-protected CRUD operations plus an Express router.
//
// Definition keys:
//   path        URL segment under /api/v1                    table  MySQL table
//   fields      { camelKey: spec }  writable fields (everything else is rejected = mass-assignment safe)
//   select      extra SELECT expressions appended to `t.*`   joins  extra JOIN clauses
//   search / filters / sorts / defaultSort   whitelists for list endpoints
//   access      { read, create, update, delete }  role lists (omit a verb to not expose it)
//   studentScope(user) -> { sql, params } | null   row filter applied when the caller is a student
//   restrictUpdate(user) -> string[] | null         limits writable keys for a role
//   prepareCreate / afterCreate / afterUpdate / beforeDelete   lifecycle hooks (run in the transaction)
const express = require('express');
const Joi = require('joi');
const pool = require('../db/pool');
const { withTransaction } = require('../db/pool');
const { authorize } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { notFound, forbidden, unprocessable } = require('../utils/AppError');
const { newId, snake, camelizeRow, asyncHandler, ok, toMysqlDateTime } = require('../utils/helpers');
const { logActivity } = require('../services/activity');

const ID_PATTERN = /^[A-Za-z0-9_-]{1,40}$/;

// ---- field spec builders -------------------------------------------------------------------
const spec = (type, o = {}) => ({ type, ...o });
const f = {
  str: (max = 255, o) => spec('str', { max, ...o }),
  text: (o) => spec('str', { max: 20000, ...o }),
  email: (o) => spec('email', o),
  url: (o) => spec('url', o),
  int: (o) => spec('int', o),
  num: (o) => spec('num', o),
  bool: (o) => spec('bool', o),
  date: (o) => spec('date', o),
  dt: (o) => spec('dt', o),
  oneOf: (values, o) => spec('enum', { values, ...o }),
  ref: (table, o) => spec('ref', { ref: table, ...o }),
};

const dateRule = Joi.string().custom((value, helpers) => {
  if (!/^\d{4}-\d{2}-\d{2}([T ].*)?$/.test(value)) return helpers.error('any.invalid');
  const day = value.slice(0, 10);
  const d = new Date(`${day}T00:00:00Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== day) return helpers.error('any.invalid');
  return day;
}, 'date');

function joiFor(s, { partial }) {
  let rule;
  switch (s.type) {
    case 'str':
      rule = Joi.string().trim().max(s.max);
      break;
    case 'email':
      rule = Joi.string().trim().email().max(255);
      break;
    case 'url':
      rule = Joi.string().trim().max(500).pattern(/^(https?:\/\/|\/|data:image\/)/i);
      break;
    case 'int':
      rule = Joi.number().integer().min(s.min ?? 0).max(s.max ?? 4294967295);
      break;
    case 'num':
      rule = Joi.number().min(s.min ?? 0).max(s.max ?? 9999999999);
      break;
    case 'bool':
      rule = Joi.boolean();
      break;
    case 'date':
      rule = dateRule;
      break;
    case 'dt':
      rule = Joi.date().iso();
      break;
    case 'enum':
      rule = Joi.string().valid(...s.values);
      break;
    case 'ref':
      rule = Joi.string().pattern(ID_PATTERN);
      break;
    default:
      throw new Error(`Unknown field type ${s.type}`);
  }
  if (s.required && !partial) return rule.required();
  // Optional values may be omitted, null, or '' (the UIs submit empty inputs as '').
  return s.required ? rule.optional() : rule.allow(null, '').optional();
}

const buildSchema = (fields, { partial, only }) => {
  const keys = {};
  for (const [key, s] of Object.entries(fields)) {
    if (only && !only.includes(key)) continue;
    keys[key] = joiFor(s, { partial });
  }
  if (!partial) keys.id = Joi.string().pattern(ID_PATTERN).optional();
  return Joi.object(keys);
};

// ---- helpers --------------------------------------------------------------------------------
const toDb = (s, v) => {
  if (v === '' || v === undefined) return null;
  if (s.type === 'dt') return toMysqlDateTime(v);
  if (s.type === 'bool') return v ? 1 : 0;
  return v;
};

async function checkRefs(conn, organizationId, def, values) {
  for (const [key, s] of Object.entries(def.fields)) {
    if (s.type !== 'ref' || values[key] === undefined || values[key] === null || values[key] === '') continue;
    const [rows] = await conn.query(`SELECT 1 FROM ${s.ref} WHERE id = ? AND organization_id = ? LIMIT 1`, [
      values[key],
      organizationId,
    ]);
    if (rows.length === 0) {
      throw unprocessable(`${key} does not reference an existing record`, 'INVALID_REFERENCE', [
        { field: key, message: 'does not reference an existing record' },
      ]);
    }
  }
}

function shapeRow(def, row) {
  const out = camelizeRow(row);
  for (const key of def.boolKeys) if (out[key] !== undefined && out[key] !== null) out[key] = !!out[key];
  for (const key of def.jsonKeys || []) {
    if (typeof out[key] === 'string') {
      try {
        out[key] = JSON.parse(out[key]);
      } catch (_) {
        /* leave as is */
      }
    }
  }
  return def.shape ? def.shape(out) : out;
}

function createResource(def) {
  def.alias = 't';
  def.boolKeys = [
    ...Object.entries(def.fields)
      .filter(([, s]) => s.type === 'bool')
      .map(([k]) => k),
    ...(def.extraBools || []),
  ];
  const createSchema = buildSchema(def.fields, { partial: false });
  const updateSchema = (only) => buildSchema(def.fields, { partial: true, only });
  const selectSql = `SELECT t.*${def.select ? `, ${def.select}` : ''} FROM ${def.table} t ${def.joins || ''}`;

  // Some definitions select per-user data (e.g. notification read flags) using `?` in the SELECT list.
  const selectParams = (user) => (def.selectParams ? def.selectParams(user) : []);
  const canRead = (user) => (def.access.read || []).includes(user.role);

  // Builds the WHERE clause shared by list/get/update/delete: tenant + (student scope) + extras.
  function scopeClause(user, extra) {
    const where = ['t.organization_id = ?'];
    const params = [user.organizationId];
    if (user.role === 'student') {
      if (!user.student) {
        where.push('1 = 0');
      } else if (def.studentScope) {
        const s = def.studentScope(user);
        if (s) {
          where.push(s.sql);
          params.push(...s.params);
        }
      }
    }
    if (def.baseWhere) {
      const b = def.baseWhere(user);
      if (b) {
        where.push(b.sql);
        params.push(...b.params);
      }
    }
    if (extra) {
      where.push(extra.sql);
      params.push(...extra.params);
    }
    return { where: where.join(' AND '), params };
  }

  async function findOne(user, id, conn = pool) {
    const { where, params } = scopeClause(user, { sql: 't.id = ?', params: [id] });
    const [rows] = await conn.query(`${selectSql} WHERE ${where} LIMIT 1`, [...selectParams(user), ...params]);
    return rows[0] ? shapeRow(def, rows[0]) : null;
  }

  async function get(user, id) {
    const row = await findOne(user, id);
    if (!row) throw notFound(`${def.label || def.path} not found`);
    return row;
  }

  // Unpaginated read used by /bootstrap (hard-capped).
  async function listAll(user, cap = 5000) {
    const { where, params } = scopeClause(user);
    const [rows] = await pool.query(
      `${selectSql} WHERE ${where} ORDER BY ${def.defaultSort || 't.id'} LIMIT ?`,
      [...selectParams(user), ...params, cap]
    );
    return rows.map((r) => shapeRow(def, r));
  }

  async function list(user, query = {}) {
    const page = Math.max(1, parseInt(query.page, 10) || 1);
    const limit = Math.min(200, Math.max(1, parseInt(query.limit, 10) || 25));
    const extras = [];
    const extraParams = [];

    const q = typeof query.search === 'string' ? query.search.trim().slice(0, 100) : '';
    if (q && def.search && def.search.length) {
      extras.push(`(${def.search.map((c) => `${c} LIKE ?`).join(' OR ')})`);
      def.search.forEach(() => extraParams.push(`%${q.replace(/[%_\\]/g, '\\$&')}%`));
    }
    for (const [param, column] of Object.entries(def.filters || {})) {
      const v = query[param];
      if (typeof v === 'string' && v !== '' && v !== 'all') {
        extras.push(`${column} = ?`);
        extraParams.push(v);
      }
    }
    const { where, params } = scopeClause(user, extras.length ? { sql: extras.join(' AND '), params: extraParams } : null);

    const sortCol = (def.sorts || {})[query.sortBy];
    const dir = String(query.sortOrder).toLowerCase() === 'asc' ? 'ASC' : 'DESC';
    const orderBy = sortCol ? `${sortCol} ${dir}` : def.defaultSort || 't.id';

    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) AS total FROM ${def.table} t ${def.joins || ''} WHERE ${where}`,
      params
    );
    const [rows] = await pool.query(`${selectSql} WHERE ${where} ORDER BY ${orderBy} LIMIT ? OFFSET ?`, [
      ...selectParams(user),
      ...params,
      limit,
      (page - 1) * limit,
    ]);
    return {
      data: rows.map((r) => shapeRow(def, r)),
      pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
    };
  }

  async function create(user, body, { conn: outer, silent } = {}) {
    const values = validate(createSchema, body);
    if (def.beforeCreate) await def.beforeCreate({ user, values });
    const run = async (conn) => {
      await checkRefs(conn, user.organizationId, def, values);
      const id = values.id || newId();
      const cols = { id, organization_id: user.organizationId };
      for (const [key, s] of Object.entries(def.fields)) {
        if (values[key] !== undefined) cols[s.col || snake(key)] = toDb(s, values[key]);
      }
      if (def.prepareCreate) Object.assign(cols, (await def.prepareCreate({ user, conn, values, id })) || {});
      const names = Object.keys(cols);
      await conn.query(
        `INSERT INTO ${def.table} (${names.join(', ')}) VALUES (${names.map(() => '?').join(', ')})`,
        names.map((n) => cols[n])
      );
      if (def.afterCreate) await def.afterCreate({ user, conn, values, id });
      if (!silent && def.logLabel) {
        await logActivity(conn, user, def.logLabel.create(values, cols), def.entity || def.table, id);
      }
      return id;
    };
    const id = outer ? await run(outer) : await withTransaction(run);
    return findOne({ ...user, role: 'super_admin' }, id, outer || pool);
  }

  async function update(user, id, body) {
    const only = def.restrictUpdate ? def.restrictUpdate(user) : null;
    const values = validate(updateSchema(only), body);
    const keys = Object.keys(values);
    if (keys.length === 0) throw unprocessable('No updatable fields supplied', 'NO_FIELDS');
    await withTransaction(async (conn) => {
      const existing = await findOne(user, id, conn);
      if (!existing) throw notFound(`${def.label || def.path} not found`);
      await checkRefs(conn, user.organizationId, def, values);
      const sets = keys.map((k) => `${def.fields[k].col || snake(k)} = ?`);
      await conn.query(`UPDATE ${def.table} SET ${sets.join(', ')} WHERE id = ? AND organization_id = ?`, [
        ...keys.map((k) => toDb(def.fields[k], values[k])),
        id,
        user.organizationId,
      ]);
      if (def.afterUpdate) await def.afterUpdate({ user, conn, values, id, existing });
      if (def.logLabel && def.logLabel.update) {
        await logActivity(conn, user, def.logLabel.update(existing, values), def.entity || def.table, id);
      }
    });
    return findOne({ ...user, role: 'super_admin' }, id);
  }

  async function remove(user, id) {
    await withTransaction(async (conn) => {
      const existing = await findOne(user, id, conn);
      if (!existing) throw notFound(`${def.label || def.path} not found`);
      if (def.beforeDelete) await def.beforeDelete({ user, conn, id, existing });
      await conn.query(`DELETE FROM ${def.table} WHERE id = ? AND organization_id = ?`, [id, user.organizationId]);
      if (def.logLabel && def.logLabel.remove) {
        await logActivity(conn, user, def.logLabel.remove(existing), def.entity || def.table, id);
      }
    });
  }

  function router() {
    const r = express.Router();
    const a = def.access;
    if (a.read) {
      r.get(
        '/',
        authorize(a.read),
        asyncHandler(async (req, res) => {
          const result = await list(req.user, req.query);
          ok(res, result.data, 'OK', 200, { pagination: result.pagination });
        })
      );
      r.get(
        '/:id',
        authorize(a.read),
        asyncHandler(async (req, res) => ok(res, await get(req.user, req.params.id)))
      );
    }
    if (a.create) {
      r.post(
        '/',
        authorize(a.create),
        asyncHandler(async (req, res) => ok(res, await create(req.user, req.body), 'Created', 201))
      );
    }
    if (a.update) {
      const handler = asyncHandler(async (req, res) => ok(res, await update(req.user, req.params.id, req.body), 'Updated'));
      r.patch('/:id', authorize(a.update), handler);
      r.put('/:id', authorize(a.update), handler);
    }
    if (a.delete) {
      r.delete(
        '/:id',
        authorize(a.delete),
        asyncHandler(async (req, res) => {
          await remove(req.user, req.params.id);
          res.status(204).end();
        })
      );
    }
    return r;
  }

  return { def, list, listAll, get, findOne, create, update, remove, router, canRead, forbidden };
}

module.exports = { createResource, f, ID_PATTERN };
