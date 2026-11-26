const mongoose = require('mongoose')
const { Schema } = mongoose

const campaignSchema = new Schema({
  name:           { type: String, required: true },
  type:           { type: String, enum: ['email','sms','whatsapp','ads','push'], required: true },
  platform:       String,
  targetAudience: String,
  budget:         Number,
  spent:          { type: Number, default: 0 },
  status:         { type: String, enum: ['draft','active','paused','completed','cancelled'], default: 'draft' },
  startDate:      Date,
  endDate:        Date,
  statistics: {
    sent:      { type: Number, default: 0 },
    delivered: { type: Number, default: 0 },
    opened:    { type: Number, default: 0 },
    clicked:   { type: Number, default: 0 },
    converted: { type: Number, default: 0 },
    failed:    { type: Number, default: 0 }
  },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
  isDeleted: { type: Boolean, default: false }
}, { timestamps: true })

campaignSchema.index({ status: 1 })
campaignSchema.index({ type: 1 })
campaignSchema.index({ isDeleted: 1 })

const Campaign = mongoose.model('Campaign', campaignSchema)
module.exports = Campaign
