const config = require('./config');

config.assertValid();

const pool = require('./db/pool');
const app = require('./app');

async function main() {
  await pool.query('SELECT 1');
  console.log('MySQL connection established');

  const server = app.listen(config.port, () => {
    console.log(`API listening on port ${server.address().port} (${config.env})`);
  });

  const shutdown = (signal) => {
    console.log(`${signal} received, shutting down`);
    server.close(async () => {
      await pool.end().catch(() => {});
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

process.on('unhandledRejection', (err) => console.error('Unhandled rejection:', err));

main().catch((err) => {
  console.error('Failed to start:', err.message);
  process.exit(1);
});
