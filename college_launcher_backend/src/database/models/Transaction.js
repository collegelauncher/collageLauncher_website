const mongoose = require('mongoose')
const { Schema } = mongoose

const transactionSchema = new Schema({
  userId:         { type: Schema.Types.ObjectId, ref: 'User', required: true },
  type:           { type: String, enum: ['credit','debit'], required: true },
  amount:         { type: Number, required: true },
  balanceAfter:   Number,
  source:         { type: String, enum: ['payment','commission','withdrawal','refund','adjustment','bonus'], required: true },
  referenceId:    Schema.Types.ObjectId,
  referenceModel: String,
  description:    String,
  status:         { type: String, enum: ['success','failed','pending'], default: 'success' },
  metadata:       Schema.Types.Mixed,
  isDeleted:      { type: Boolean, default: false }
}, { timestamps: true })

transactionSchema.index({ userId: 1 })
transactionSchema.index({ type: 1 })
transactionSchema.index({ source: 1 })
transactionSchema.index({ status: 1 })

const Transaction = mongoose.model('Transaction', transactionSchema)
module.exports = Transaction
