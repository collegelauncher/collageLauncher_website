const mongoose = require('mongoose')
const { Schema } = mongoose

const fraudAlertSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User' },
  type: {
    type: String,
    enum: ['multiple_accounts','fake_documents','fake_application','suspicious_payment','multiple_submissions','identity_theft','other']
  },
  riskLevel:       { type: String, enum: ['low','medium','high','critical'], default: 'medium' },
  status:          { type: String, enum: ['open','under_investigation','resolved','dismissed'], default: 'open' },
  details:         Schema.Types.Mixed,
  evidence: [{
    description: String,
    fileUrl:     String,
    addedAt:     { type: Date, default: Date.now }
  }],
  resolution:      String,
  resolutionNotes: String,
  action:          { type: String, enum: ['none','warned','account_suspended','reported','further_investigation'] },
  investigatedAt:  Date,
  investigatedBy:  { type: Schema.Types.ObjectId, ref: 'User' },
  resolvedAt:      Date,
  resolvedBy:      { type: Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true })

fraudAlertSchema.index({ userId: 1 })
fraudAlertSchema.index({ status: 1 })
fraudAlertSchema.index({ riskLevel: 1 })

const FraudAlert = mongoose.model('FraudAlert', fraudAlertSchema)
module.exports = FraudAlert
