require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const College = require('./models/College');
const User = require('./models/User');

async function seedCleanColleges() {
  try {
    console.log("Connecting to MongoDB Atlas...");
    await connectDB();

    // Find an admin user for createdBy reference
    let adminUser = await User.findOne({ role: { $in: ['super_admin', 'admin'] } });
    if (!adminUser) {
      adminUser = await User.findOne({});
    }

    if (!adminUser) {
      console.log("No existing user found. Creating system admin user...");
      adminUser = await User.create({
        name: "Super Admin",
        email: "superadmin@collegelauncher.com",
        password: "SuperAdmin@123Password!",
        role: "super_admin",
        isEmailVerified: true
      });
    }

    console.log(`Using admin user ID: ${adminUser._id} (${adminUser.email})`);

    // 1. Delete all old colleges
    console.log("Deleting old colleges from MongoDB Atlas...");
    const deleteRes = await College.deleteMany({});
    console.log(`Successfully removed ${deleteRes.deletedCount} old college documents.`);

    // 2. Read clean_colleges.json
    const cleanFilePath = path.join(__dirname, '../../clean_colleges.json');
    if (!fs.existsSync(cleanFilePath)) {
      throw new Error(`clean_colleges.json not found at ${cleanFilePath}`);
    }

    const cleanData = JSON.parse(fs.readFileSync(cleanFilePath, 'utf8'));
    console.log(`Loaded ${cleanData.length} colleges from clean_colleges.json.`);

    // 3. Attach createdBy ID to each college
    const collegesToInsert = cleanData.map(c => ({
      ...c,
      createdBy: adminUser._id
    }));

    // 4. Insert new colleges into MongoDB
    console.log("Inserting new 150 colleges into MongoDB Atlas...");
    const inserted = await College.insertMany(collegesToInsert);
    console.log(`Successfully inserted ${inserted.length} new colleges into database!`);

    console.log("\n=================== SEED SUMMARY ===================");
    console.log(`- Old Colleges Deleted: ${deleteRes.deletedCount}`);
    console.log(`- New Colleges Inserted: ${inserted.length}`);
    console.log("====================================================");

    process.exit(0);
  } catch (err) {
    console.error("Error seeding colleges:", err.message);
    process.exit(1);
  }
}

seedCleanColleges();
