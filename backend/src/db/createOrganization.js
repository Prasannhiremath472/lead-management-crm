// Creates a real (non-demo) organization with its first super-admin sign-in, for production use.
//   ORG_NAME="Digixperts Institute" ORG_PREFIX=DGX ADMIN_NAME="Full Name" ADMIN_EMAIL=you@example.com \
//   ADMIN_PASSWORD='<strong password>' npm run org:create
// Values come from the environment (not argv) so the password never appears in process listings.
// Safe to re-run: an existing organization/user with the same id/e-mail is left untouched.
const config = require('../config');
config.assertValid();

const pool = require('../db/pool');
const { withTransaction } = pool;
const { hashPassword } = require('../services/auth');
const { newId } = require('../utils/helpers');

const required = (name) => {
  const v = (process.env[name] || '').trim();
  if (!v) throw new Error(`${name} is required`);
  return v;
};

async function main() {
  const name = required('ORG_NAME');
  const prefix = required('ORG_PREFIX').toUpperCase();
  const adminName = required('ADMIN_NAME');
  const email = required('ADMIN_EMAIL').toLowerCase();
  const password = required('ADMIN_PASSWORD');

  if (!/^[A-Z0-9]{2,12}$/.test(prefix)) throw new Error('ORG_PREFIX must be 2-12 letters/digits');
  if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error('ADMIN_EMAIL is not a valid e-mail address');
  if (password.length < 12) throw new Error('ADMIN_PASSWORD must be at least 12 characters');

  const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
  if (existing.length) throw new Error(`A user with e-mail ${email} already exists`);

  const orgId = process.env.ORG_ID && /^[A-Za-z0-9_-]{1,40}$/.test(process.env.ORG_ID) ? process.env.ORG_ID : newId();
  const userId = newId();
  const hash = await hashPassword(password);

  await withTransaction(async (conn) => {
    await conn.query(
      `INSERT INTO organizations (id, name, code_prefix, website, email, phone, address) VALUES (?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE name = name`,
      [orgId, name, prefix, process.env.ORG_WEBSITE || null, process.env.ORG_EMAIL || null, process.env.ORG_PHONE || null, process.env.ORG_ADDRESS || null]
    );
    await conn.query(
      `INSERT INTO users (id, organization_id, email, password_hash, full_name, role) VALUES (?, ?, ?, ?, ?, 'super_admin')`,
      [userId, orgId, email, hash, adminName]
    );
    await conn.query(
      `INSERT INTO staff (id, organization_id, user_id, staff_code, designation) VALUES (?, ?, ?, ?, 'Director')`,
      [newId(), orgId, userId, `${prefix}-STF-001`]
    );
  });

  console.log(`Organization created.\n  PUBLIC_ORGANIZATION_ID=${orgId}\n  Super admin sign-in: ${email}`);
}

main()
  .catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
