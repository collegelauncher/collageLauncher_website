const mongoose = require('mongoose')
const { Schema } = mongoose

const commissionSettingsSchema = new Schema({
  key:                  { type: String, required: true, unique: true, default: 'commission' },
  defaultPercentage:    { type: Number, default: 10 },
  minPayoutAmount:      { type: Number, default: 500 },
  maxPayoutAmount:      { type: Number, default: 100000 },
  payoutFrequency:      { type: String, enum: ['weekly','biweekly','monthly'], default: 'monthly' },
  payoutProcessingDays: { type: Number, default: 7 },
  tdsEnabled:           { type: Boolean, default: true },
  tdsPercentage:        { type: Number, default: 10 }
}, { timestamps: true })

const CommissionSettings = mongoose.model('CommissionSettings', commissionSettingsSchema)
module.exports = CommissionSettings
