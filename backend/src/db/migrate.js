// Applies sql/schema.sql. `--drop` first drops every table (development only).
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const config = require('../config');

async function main() {
  config.assertValid();
  if (process.argv.includes('--drop') && config.isProduction) {
    throw new Error('Refusing to --drop in production.');
  }
  const conn = await mysql.createConnection({
    host: config.db.host,
    port: config.db.port,
    user: config.db.user,
    password: config.db.password,
    database: config.db.database,
    multipleStatements: true,
  });
  try {
    if (process.argv.includes('--drop')) {
      const [tables] = await conn.query('SHOW TABLES');
      await conn.query('SET FOREIGN_KEY_CHECKS = 0');
      for (const row of tables) {
        await conn.query(`DROP TABLE IF EXISTS \`${Object.values(row)[0]}\``);
      }
      await conn.query('SET FOREIGN_KEY_CHECKS = 1');
      console.log(`Dropped ${tables.length} tables`);
    }
    const sql = fs.readFileSync(path.join(__dirname, '../../sql/schema.sql'), 'utf8');
    await conn.query(sql);
    console.log('Schema applied');
  } finally {
    await conn.end();
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
