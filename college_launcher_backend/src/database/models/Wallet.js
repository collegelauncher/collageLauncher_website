const mongoose = require('mongoose')
const { Schema } = mongoose

const walletSchema = new Schema({
  userId:         { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  balance:        { type: Number, default: 0, min: 0 },
  currency:       { type: String, default: 'INR' },
  totalEarned:    { type: Number, default: 0 },
  totalWithdrawn: { type: Number, default: 0 }
}, { timestamps: true })

walletSchema.index({ userId: 1 }, { unique: true })

const Wallet = mongoose.model('Wallet', walletSchema)
module.exports = Wallet
