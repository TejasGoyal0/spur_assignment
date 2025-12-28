import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { initializeDatabase, closeDatabase } from './client.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, '../../.env') });

async function migrate() {
  try {
    await initializeDatabase();
    await closeDatabase();
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    await closeDatabase();
    process.exit(1);
  }
}

migrate();
