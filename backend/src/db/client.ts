import pg from 'pg';
import { join } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import dotenv from 'dotenv';
import dns from 'dns';
import { parse } from 'pg-connection-string';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dns.setDefaultResultOrder('ipv4first');

dotenv.config({ path: join(__dirname, '../../.env') });

const { Pool } = pg;

const databaseUrl = process.env.DATABASE_URL || 'postgresql://localhost:5432/spur';

const isSQLite = databaseUrl.startsWith('sqlite:');

let pool: pg.Pool | null = null;

if (!isSQLite) {
  const config = parse(databaseUrl);

  const originalHost = config.host;
  const directIp = '18.215.6.120';

  pool = new Pool({
    host: directIp,
    port: config.port ? parseInt(config.port) : 5432,
    database: config.database || undefined,
    user: config.user || undefined,
    password: config.password || undefined,
    ssl: {
      rejectUnauthorized: false,
      servername: originalHost || undefined,
    },
    connectionTimeoutMillis: 30000,
  });

  pool.on('error', (err) => {
    console.error('Unexpected error on idle client', err);
    process.exit(-1);
  });
}

export async function initializeDatabase() {
  if (isSQLite) {
    return;
  }

  if (!pool) return;

  try {
    const client = await pool.connect();
    client.release();
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  }
}

export function getPool() {
  if (isSQLite) {
    throw new Error('SQLite not fully implemented.');
  }
  if (!pool) {
    throw new Error('Database pool not initialized');
  }
  return pool;
}

export async function closeDatabase() {
  if (pool) {
    await pool.end();
  }
}
