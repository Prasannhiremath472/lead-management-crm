const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const Joi = require('joi');
const config = require('../config');
const pool = require('../db/pool');
const { signToken } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { unauthorized, badRequest } = require('../utils/AppError');
const { sendMail } = require('./mailer');
const { logActivity } = require('./activity');

const BCRYPT_ROUNDS = 10;
// Compared against when the e-mail is unknown so response timing does not reveal valid accounts.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', BCRYPT_ROUNDS);

const password = Joi.string().min(8).max(128).required();

const schemas = {
  login: Joi.object({ email: Joi.string().email().max(255).required(), password: Joi.string().max(128).required() }),
  forgot: Joi.object({ email: Joi.string().email().max(255).required() }),
  reset: Joi.object({ token: Joi.string().hex().length(64).required(), password }),
  changePassword: Joi.object({ currentPassword: Joi.string().max(128).required(), newPassword: password }),
};

const hashPassword = (plain) => bcrypt.hash(plain, BCRYPT_ROUNDS);
const sha256 = (v) => crypto.createHash('sha256').update(v).digest('hex');

// Shape consumed by the frontends (UserProfile).
function toProfile(row) {
  return {
    id: row.id,
    organizationId: row.organization_id,
    role: row.role,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone || '',
    avatarUrl: row.avatar_url || undefined,
    isActive: !!row.is_active,
    lastLoginAt: row.last_login_at || undefined,
    studentIdRef: row.student_id || undefined,
  };
}

async function findProfile(userId) {
  const [rows] = await pool.query(
    `SELECT u.*, s.id AS student_id FROM users u
       LEFT JOIN students s ON s.profile_id = u.id WHERE u.id = ? LIMIT 1`,
    [userId]
  );
  return rows[0] ? toProfile(rows[0]) : null;
}

async function login(body) {
  const { email, password: plain } = validate(schemas.login, body);
  const [rows] = await pool.query(
    `SELECT u.*, s.id AS student_id FROM users u
       LEFT JOIN students s ON s.profile_id = u.id WHERE u.email = ? LIMIT 1`,
    [email.toLowerCase()]
  );
  const user = rows[0];
  const matches = await bcrypt.compare(plain, user ? user.password_hash : DUMMY_HASH);
  if (!user || !matches || !user.is_active) {
    throw unauthorized('Invalid email or password', 'INVALID_CREDENTIALS');
  }
  await pool.query('UPDATE users SET last_login_at = UTC_TIMESTAMP() WHERE id = ?', [user.id]);
  await logActivity(
    null,
    { id: user.id, organizationId: user.organization_id, fullName: user.full_name, role: user.role },
    'User signed in',
    'auth',
    user.id
  );
  return { token: signToken(user), user: toProfile(user) };
}

async function forgotPassword(body) {
  const { email } = validate(schemas.forgot, body);
  const [rows] = await pool.query('SELECT id, full_name FROM users WHERE email = ? AND is_active = 1', [
    email.toLowerCase(),
  ]);
  if (rows[0]) {
    const token = crypto.randomBytes(32).toString('hex');
    await pool.query(
      `UPDATE users SET reset_token_hash = ?, reset_token_expires = DATE_ADD(UTC_TIMESTAMP(), INTERVAL 1 HOUR)
        WHERE id = ?`,
      [sha256(token), rows[0].id]
    );
    const link = `${config.passwordResetUrl}?token=${token}`;
    await sendMail({
      to: email,
      subject: 'Reset your password',
      text: `Hello ${rows[0].full_name},\n\nUse the link below to reset your password (valid for 1 hour):\n${link}\n\nIf you did not request this, ignore this e-mail.`,
      html: `<p>Hello ${rows[0].full_name.replace(/[<>&]/g, '')},</p><p><a href="${link}">Reset your password</a> (valid for 1 hour).</p><p>If you did not request this, ignore this e-mail.</p>`,
    });
  }
  // Always the same response so account existence is not disclosed.
}

async function resetPassword(body) {
  const { token, password: newPassword } = validate(schemas.reset, body);
  const [rows] = await pool.query(
    'SELECT id FROM users WHERE reset_token_hash = ? AND reset_token_expires > UTC_TIMESTAMP() LIMIT 1',
    [sha256(token)]
  );
  if (!rows[0]) throw badRequest('This reset link is invalid or has expired', 'RESET_TOKEN_INVALID');
  await pool.query(
    'UPDATE users SET password_hash = ?, reset_token_hash = NULL, reset_token_expires = NULL WHERE id = ?',
    [await hashPassword(newPassword), rows[0].id]
  );
}

async function changePassword(userId, body) {
  const { currentPassword, newPassword } = validate(schemas.changePassword, body);
  const [rows] = await pool.query('SELECT password_hash FROM users WHERE id = ?', [userId]);
  if (!rows[0] || !(await bcrypt.compare(currentPassword, rows[0].password_hash))) {
    throw badRequest('Current password is incorrect', 'INVALID_CURRENT_PASSWORD');
  }
  await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [await hashPassword(newPassword), userId]);
}

module.exports = { login, forgotPassword, resetPassword, changePassword, findProfile, hashPassword, toProfile };
