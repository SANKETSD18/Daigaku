import { db } from './index.js';
import { sql } from 'drizzle-orm';

async function cleanup() {
  try {
    console.log('Dropping existing tables...');
    await db.execute(sql`DROP TABLE IF EXISTS subjects CASCADE`);
    await db.execute(sql`DROP TABLE IF EXISTS members CASCADE`);
    await db.execute(sql`DROP TABLE IF EXISTS courses CASCADE`);
    await db.execute(sql`DROP TABLE IF EXISTS colleges CASCADE`);
    console.log('Old tables dropped successfully.');
    process.exit(0);
  } catch (err) {
    console.error('Error dropping tables:', err);
    process.exit(1);
  }
}

cleanup();
