import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { packages } from './shared/schema';
import { eq } from 'drizzle-orm';

const sql = postgres(process.env.DATABASE_URL!);
const db = drizzle(sql);

async function debugPackage17() {
  try {
    console.log('🔍 Debugging Package ID 17...');
    
    // Get package 17
    const package17 = await db.select().from(packages).where(eq(packages.id, 17));
    
    if (package17.length === 0) {
      console.log('❌ Package 17 not found in database');
      return;
    }
    
    console.log('📦 Package 17 Data:');
    console.log(JSON.stringify(package17[0], null, 2));
    
    // Count null fields
    const pkg = package17[0];
    const nullFields = Object.entries(pkg).filter(([key, value]) => value === null);
    
    console.log(`\n📊 Package 17 has ${nullFields.length} null fields:`);
    nullFields.forEach(([field, value]) => {
      console.log(`  - ${field}: ${value}`);
    });
    
    // Compare with a working package (let's try package 1)
    const workingPackages = await db.select().from(packages).where(eq(packages.id, 1));
    
    if (workingPackages.length > 0) {
      console.log('\n📦 Package 1 Data (for comparison):');
      const workingPkg = workingPackages[0];
      const workingNullFields = Object.entries(workingPkg).filter(([key, value]) => value === null);
      console.log(`Package 1 has ${workingNullFields.length} null fields`);
      
      // Show fields that are null in package 17 but not in package 1
      const fieldsToFix = nullFields.filter(([field]) => 
        workingPkg[field as keyof typeof workingPkg] !== null
      );
      
      if (fieldsToFix.length > 0) {
        console.log('\n🔧 Fields that should be populated in Package 17:');
        fieldsToFix.forEach(([field]) => {
          console.log(`  - ${field}: ${workingPkg[field as keyof typeof workingPkg]}`);
        });
      }
    }
    
    // Get all packages to see pattern
    const allPackages = await db.select().from(packages);
    console.log(`\n📊 Total packages in database: ${allPackages.length}`);
    
    // Show packages with minimal data (likely having the same issue)
    const problematicPackages = allPackages.filter(pkg => {
      const nullCount = Object.values(pkg).filter(val => val === null).length;
      return nullCount > 10; // Packages with more than 10 null fields
    });
    
    console.log(`\n⚠️  Packages with excessive null fields (like Package 17): ${problematicPackages.length}`);
    problematicPackages.forEach(pkg => {
      const nullCount = Object.values(pkg).filter(val => val === null).length;
      console.log(`  - Package ${pkg.id}: ${pkg.title || 'Untitled'} (${nullCount} null fields)`);
    });
    
    await sql.end();
  } catch (error) {
    console.error('❌ Error debugging package 17:', error);
    await sql.end();
  }
}

debugPackage17();