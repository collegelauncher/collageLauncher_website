require('dotenv').config()
const mongoose = require('mongoose')
const connectDB = require('../src/config/db')
const College = require('../src/database/models/College')
const Blog = require('../src/database/models/Blog')
const User = require('../src/database/models/User')

const audit = async () => {
  try {
    await connectDB()
    console.log('Connected to DB.')
    
    const userCount = await User.countDocuments()
    const collegeCount = await College.countDocuments()
    const blogCount = await Blog.countDocuments()
    
    console.log(`Users count: ${userCount}`)
    console.log(`Colleges count: ${collegeCount}`)
    console.log(`Blogs count: ${blogCount}`)
    
    if (collegeCount > 0) {
      const sampleColleges = await College.find().limit(3).select('name slug logo bannerImage status')
      console.log('Sample Colleges in DB:', sampleColleges)
    }
    
    if (blogCount > 0) {
      const sampleBlogs = await Blog.find().limit(3).select('title slug category status')
      console.log('Sample Blogs in DB:', sampleBlogs)
    }

    process.exit(0)
  } catch (err) {
    console.error('Audit failed:', err)
    process.exit(1)
  }
}

audit()
