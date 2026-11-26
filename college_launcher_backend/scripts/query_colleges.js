require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../src/config/db');
const College = require('../src/database/models/College');

async function main() {
  try {
    await connectDB();
    const colleges = await College.find({});
    console.log("COLLEGES IN DATABASE:");
    colleges.forEach(c => {
      console.log(`- Name: "${c.name}", Slug: "${c.slug}" (type: ${typeof c.slug}), Status: "${c.status}", isDeleted: ${c.isDeleted}, ID: ${c._id}`);
    });
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

main();
