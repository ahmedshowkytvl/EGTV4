import { pool } from './server/db';

async function addArabicColumns() {
  try {
    console.log('Adding Arabic columns to hero_slides table...');
    
    const queries = [
      'ALTER TABLE hero_slides ADD COLUMN IF NOT EXISTS title_ar TEXT',
      'ALTER TABLE hero_slides ADD COLUMN IF NOT EXISTS subtitle_ar TEXT',
      'ALTER TABLE hero_slides ADD COLUMN IF NOT EXISTS description_ar TEXT',
      'ALTER TABLE hero_slides ADD COLUMN IF NOT EXISTS button_text_ar TEXT',
      'ALTER TABLE hero_slides ADD COLUMN IF NOT EXISTS secondary_button_text_ar TEXT'
    ];

    for (const query of queries) {
      console.log(`Executing: ${query}`);
      await pool.query(query);
    }

    console.log('Successfully added Arabic columns to hero_slides table');
    process.exit(0);
  } catch (error) {
    console.error('Error adding Arabic columns:', error);
    process.exit(1);
  }
}

addArabicColumns();