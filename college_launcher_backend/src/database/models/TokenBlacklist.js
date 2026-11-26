const mongoose = require('mongoose')
const { Schema } = mongoose

const tokenBlacklistSchema = new Schema({
  token:          { type: String, required: true, unique: true },
  userId:         String,
  blacklistedAt:  { type: Date, default: Date.now },
  expiresAt:      Date
})

tokenBlacklistSchema.index({ token: 1 }, { unique: true })
tokenBlacklistSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })

const TokenBlacklist = mongoose.model('TokenBlacklist', tokenBlacklistSchema)
module.exports = TokenBlacklist
