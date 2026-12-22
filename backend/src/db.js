const { Pool, types } = require('pg');

// Return DATE columns as plain 'YYYY-MM-DD' text so time zones cannot shift them
types.setTypeParser(1082, (value) => value);

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 5432),
  database: process.env.DB_NAME || 'labtrack',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
  max: 10,
  connectionTimeoutMillis: 3000,
});

// Without this handler, a database restart would crash the API
pool.on('error', (err) => console.error('Database pool error:', err.message));

module.exports = pool;
