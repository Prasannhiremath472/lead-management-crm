require('dotenv').config({ path: '.env' });
require('dotenv').config({ path: '.env.local' });

const isProduction = process.env.NODE_ENV === 'production';

const list = (value, fallback) =>
  (value || fallback)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

const config = {
  env: process.env.NODE_ENV || 'development',
  isProduction,
  port: Number(process.env.PORT) || 8888,
  db: {
    host: process.env.MYSQL_HOST || 'localhost',
    port: Number(process.env.MYSQL_PORT) || 3306,
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DATABASE,
    connectionLimit: Number(process.env.MYSQL_POOL_SIZE) || 10,
  },
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '12h',
  },
  corsOrigins: list(process.env.CORS_ORIGINS, 'http://localhost:5173,http://localhost:5174'),
  // Where the "reset password" e-mail link points to (the CRM frontend).
  passwordResetUrl: process.env.PASSWORD_RESET_URL || 'http://localhost:5173/reset-password',
  mail: {
    resendApiKey: process.env.RESEND_API_KEY || process.env.RESEND_API,
    from: process.env.MAIL_FROM || process.env.APP_EMAIL || 'no-reply@example.com',
  },
  // Organization whose courses are listed on, and whose enquiries are created by, the public website.
  publicOrganizationId: process.env.PUBLIC_ORGANIZATION_ID || '',
  // POST /api/v1/system/reset-demo wipes and re-seeds the caller's organization.
  allowDemoReset: process.env.ALLOW_DEMO_RESET === 'true',
};

config.assertValid = () => {
  const problems = [];
  if (!config.jwt.secret || config.jwt.secret.length < 16) {
    problems.push('JWT_SECRET must be set (at least 16 characters).');
  }
  if (!config.db.user || !config.db.database) {
    problems.push('MYSQL_USER and MYSQL_DATABASE must be set.');
  }
  if (problems.length) {
    throw new Error(`Invalid configuration:\n - ${problems.join('\n - ')}`);
  }
};

module.exports = config;
