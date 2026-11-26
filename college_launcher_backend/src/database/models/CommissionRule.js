const mongoose = require('mongoose')
const { Schema } = mongoose

const commissionRuleSchema = new Schema({
  name:             { type: String, required: true },
  description:      String,
  type:             { type: String, enum: ['percentage','fixed'], required: true },
  value:            { type: Number, required: true },
  applicableTo:     { type: String, enum: ['all','specific_college','specific_course'], default: 'all' },
  collegeId:        { type: Schema.Types.ObjectId, ref: 'College' },
  course:           String,
  agentType:        String,
  minApplicationFee:Number,
  maxCommissionCap: Number,
  isActive:         { type: Boolean, default: true },
  createdBy:        { type: Schema.Types.ObjectId, ref: 'User' },
  isDeleted:        { type: Boolean, default: false }
}, { timestamps: true })

commissionRuleSchema.index({ isActive: 1 })
commissionRuleSchema.index({ isDeleted: 1 })

const CommissionRule = mongoose.model('CommissionRule', commissionRuleSchema)
module.exports = CommissionRule
