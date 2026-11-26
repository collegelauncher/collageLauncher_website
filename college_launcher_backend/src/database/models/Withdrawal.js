const mongoose = require('mongoose')
const { Schema } = mongoose

const withdrawalSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true, min: 1 },
  status: { type: String, enum: ['pending','approved','rejected','processed'], default: 'pending' },
  bankDetails: {
    accountNumber: { type: String, required: true },
    ifsc:          { type: String, required: true },
    accountName:   { type: String, required: true },
    bankName:      String
  },
  upiId:          String,
  processedAt:    Date,
  processedBy:    { type: Schema.Types.ObjectId, ref: 'User' },
  rejectionReason:String,
  transactionRef: String,
  isDeleted:      { type: Boolean, default: false }
}, { timestamps: true })

withdrawalSchema.index({ userId: 1 })
withdrawalSchema.index({ status: 1 })

const Withdrawal = mongoose.model('Withdrawal', withdrawalSchema)
module.exports = Withdrawal
