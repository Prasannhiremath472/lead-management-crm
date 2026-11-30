const jwt = require('jsonwebtoken');
const config = require('../config');
const pool = require('../db/pool');
const { unauthorized, forbidden } = require('../utils/AppError');
const { asyncHandler } = require('../utils/helpers');

const STAFF_ROLES = ['super_admin', 'admin', 'counsellor', 'accounts', 'faculty', 'placement_officer'];
const ADMINS = ['super_admin', 'admin'];

function signToken(user) {
  return jwt.sign({ org: user.organization_id, role: user.role }, config.jwt.secret, {
    subject: user.id,
    expiresIn: config.jwt.expiresIn,
    algorithm: 'HS256',
  });
}

// Verifies the bearer token, then loads the *current* user row so deactivated accounts and
// role changes take effect immediately. Tenant (organization) always comes from the DB row,
// never from the request.
const authenticate = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) throw unauthorized('No authentication token provided', 'TOKEN_MISSING');

  let payload;
  try {
    payload = jwt.verify(token, config.jwt.secret, { algorithms: ['HS256'] });
  } catch (err) {
    throw unauthorized(
      err.name === 'TokenExpiredError' ? 'Session expired, please sign in again' : 'Invalid token',
      err.name === 'TokenExpiredError' ? 'TOKEN_EXPIRED' : 'TOKEN_INVALID'
    );
  }

  const [rows] = await pool.query(
    `SELECT u.id, u.organization_id, u.email, u.full_name, u.phone, u.avatar_url, u.role, u.is_active,
            s.id AS student_id, s.enrolled_course_id, s.enrolled_batch_id
       FROM users u
       LEFT JOIN students s ON s.profile_id = u.id AND u.role = 'student'
      WHERE u.id = ? LIMIT 1`,
    [payload.sub]
  );
  const u = rows[0];
  if (!u || !u.is_active) throw unauthorized('Account not found or disabled', 'ACCOUNT_DISABLED');

  req.user = {
    id: u.id,
    organizationId: u.organization_id,
    email: u.email,
    fullName: u.full_name,
    phone: u.phone,
    avatarUrl: u.avatar_url,
    role: u.role,
    student: u.student_id
      ? { id: u.student_id, courseId: u.enrolled_course_id, batchId: u.enrolled_batch_id }
      : null,
  };
  next();
});

// authorize('admin', 'accounts') or authorize(ROLE_LIST)
const authorize =
  (...roles) =>
  (req, res, next) => {
    const allowed = roles.flat();
    if (!req.user || !allowed.includes(req.user.role)) return next(forbidden());
    return next();
  };

module.exports = { authenticate, authorize, signToken, STAFF_ROLES, ADMINS };
