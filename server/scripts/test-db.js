require('dotenv/config');
const { Pool } = require('pg');
const { PrismaPg } = require('@prisma/adapter-pg');
const { PrismaClient } = require('@prisma/client');

console.log('DATABASE_URL:', process.env.DATABASE_URL ? 'SET ✓' : 'MISSING ✗');

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

prisma.$queryRaw`SELECT 1 as ok`
  .then(r => {
    console.log('✅ DB connection OK:', r);
    process.exit(0);
  })
  .catch(e => {
    console.error('❌ DB connection FAILED:', e.message);
    console.error('Code:', e.code);
    process.exit(1);
  });
