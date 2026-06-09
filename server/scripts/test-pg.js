require('dotenv/config');
const { Pool } = require('pg');

const connectionString = process.env.DATABASE_URL;
console.log('Testing raw pg connection...');
console.log('URL (masked):', connectionString.replace(/:([^:@]+)@/, ':***@'));

const pool = new Pool({ connectionString });
pool.query('SELECT 1 as ok')
  .then(r => {
    console.log('✅ Raw PG connection OK:', r.rows);
    pool.end();
    process.exit(0);
  })
  .catch(e => {
    console.error('❌ Raw PG connection FAILED:', e.message);
    console.error('Error code:', e.code);
    pool.end();
    process.exit(1);
  });
