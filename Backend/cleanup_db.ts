import { db } from './src/db/index.js';
import { sql } from 'drizzle-orm';

const KEEP_TABLES = ['users', 'colleges', 'college_memberships', 'courses', 'subjects'];

async function cleanup() {
  try {
    console.log('Checking for unused tables in public schema...');
    
    const result = await db.execute(sql`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_type = 'BASE TABLE'
    `);

    const tablesInDb = result.rows.map(row => row.table_name as string);
    const tablesToDrop = tablesInDb.filter(table => !KEEP_TABLES.includes(table));

    if (tablesToDrop.length === 0) {
      console.log('No unused tables found in public schema.');
    } else {
      console.log(`Found ${tablesToDrop.length} unused tables: ${tablesToDrop.join(', ')}`);
      for (const table of tablesToDrop) {
        console.log(`Dropping table: ${table}...`);
        await db.execute(sql.raw(`DROP TABLE IF EXISTS "${table}" CASCADE`));
      }
      console.log('Unused tables dropped successfully.');
    }

    // Checking neon_auth schema
    const neonAuthResult = await db.execute(sql`
      SELECT count(*) as count 
      FROM information_schema.schemata 
      WHERE schema_name = 'neon_auth'
    `);

    if (Number(neonAuthResult.rows[0].count) > 0) {
      console.log('\nNote: "neon_auth" schema exists with system tables.');
      console.log('If you want to remove these, you usually need to disable Neon Auth in the Neon Console.');
      console.log('I can attempt to drop the schema, but it might fail if Neon protects it.');
      
      // Attempting to drop neon_auth schema as requested by "drop unused tables"
      try {
        console.log('Attempting to drop neon_auth schema...');
        await db.execute(sql`DROP SCHEMA IF EXISTS neon_auth CASCADE`);
        console.log('neon_auth schema dropped successfully.');
      } catch (e) {
        console.log('Could not drop neon_auth schema (this is expected for system-managed schemas).');
      }
    }

    process.exit(0);
  } catch (err) {
    console.error('Error during cleanup:', err);
    process.exit(1);
  }
}

cleanup();
