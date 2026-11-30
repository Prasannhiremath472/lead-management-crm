const pool = require('../db/pool');
const { newId } = require('../utils/helpers');

// Records an audit-trail entry. `conn` may be a transaction connection or the pool.
// Failures never break the business operation.
async function logActivity(conn, user, action, entityType, entityId, details) {
  try {
    await (conn || pool).query(
      `INSERT INTO activity_logs
         (id, organization_id, user_id, user_name, user_role, action, entity_type, entity_id, details)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        newId(),
        user.organizationId,
        user.id || null,
        user.fullName || 'System',
        user.role || 'system',
        String(action).slice(0, 255),
        String(entityType).slice(0, 50),
        entityId || null,
        details ? JSON.stringify(details) : null,
      ]
    );
  } catch (err) {
    console.error('[activity] failed to write log:', err.message);
  }
}

module.exports = { logActivity };
