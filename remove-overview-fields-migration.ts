import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

const sql = postgres(process.env.DATABASE_URL!);
const db = drizzle(sql);

async function removeOverviewFields() {
  try {
    console.log('🗑️ Removing overview and overview_ar fields from packages table...');
    
    // Check if columns exist before trying to drop them
    const checkColumnsQuery = `
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'packages' 
      AND column_name IN ('overview', 'overview_ar');
    `;
    
    const existingColumns = await sql.unsafe(checkColumnsQuery);
    console.log('📋 Existing overview columns:', existingColumns.map(col => col.column_name));
    
    if (existingColumns.length === 0) {
      console.log('✅ Overview columns do not exist, nothing to remove');
      await sql.end();
      return;
    }
    
    // Drop overview column if it exists
    if (existingColumns.some(col => col.column_name === 'overview')) {
      console.log('🗑️ Dropping overview column...');
      await sql.unsafe('ALTER TABLE packages DROP COLUMN IF EXISTS overview');
      console.log('✅ Dropped overview column');
    }
    
    // Drop overview_ar column if it exists
    if (existingColumns.some(col => col.column_name === 'overview_ar')) {
      console.log('🗑️ Dropping overview_ar column...');
      await sql.unsafe('ALTER TABLE packages DROP COLUMN IF EXISTS overview_ar');
      console.log('✅ Dropped overview_ar column');
    }
    
    console.log('✅ Successfully removed overview fields from packages table');
    console.log('📝 The system will now use description and description_ar fields instead');
    
    await sql.end();
    
  } catch (error) {
    console.error('❌ Error removing overview fields:', error);
    await sql.end();
    process.exit(1);
  }
}

removeOverviewFields();