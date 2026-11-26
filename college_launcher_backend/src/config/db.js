const mongoose = require('mongoose')
const logger = require('./logger')

const connectDB = async (retries = 3) => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      maxPoolSize: 50,
      socketTimeoutMS: 45000
    })
    logger.info('MongoDB connected successfully')
  } catch (err) {
    if (retries > 0) {
      logger.warn(`MongoDB connection failed. Retrying in 5s... (${retries} left)`)
      await new Promise(r => setTimeout(r, 5000))
      return connectDB(retries - 1)
    }
    logger.error('MongoDB connection failed after 3 retries:', err.message)
    process.exit(1)
  }
}
module.exports = connectDB