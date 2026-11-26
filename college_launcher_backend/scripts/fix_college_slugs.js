require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../src/config/db');
const College = require('../src/database/models/College');

async function main() {
  try {
    await connectDB();
    const colleges = await College.find({});
    console.log(`Found ${colleges.length} colleges. Checking for missing slugs...`);
    
    let updatedCount = 0;
    for (const c of colleges) {
      if (!c.slug || c.slug === 'undefined') {
        const generatedSlug = c.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') + (c.establishedYear ? `-${c.establishedYear}` : '');
          
        c.slug = generatedSlug;
        await c.save();
        console.log(`- Updated college "${c.name}" with slug: "${generatedSlug}"`);
        updatedCount++;
      }
    }
    
    console.log(`Migration complete. Updated ${updatedCount} colleges.`);
    process.exit(0);
  } catch (err) {
    console.error("Migration failed:", err);
    process.exit(1);
  }
}

main();
