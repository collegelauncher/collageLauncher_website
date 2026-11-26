const mongoose = require('mongoose')
const { Schema } = mongoose

const commissionSchema = new Schema({
  agentId:          { type: Schema.Types.ObjectId, ref: 'User', required: true },
  studentId:        { type: Schema.Types.ObjectId, ref: 'Student' },
  applicationId:    { type: Schema.Types.ObjectId, ref: 'Application' },
  paymentId:        { type: Schema.Types.ObjectId, ref: 'Payment' },
  commissionRuleId: { type: Schema.Types.ObjectId, ref: 'CommissionRule' },
  amount:           { type: Number, required: true },
  percentage:       Number,
  status:           { type: String, enum: ['pending','approved','paid','rejected'], default: 'pending' },
  approvedBy:       { type: Schema.Types.ObjectId, ref: 'User' },
  approvedAt:       Date,
  paidAt:           Date,
  rejectionReason:  String,
  isDeleted:        { type: Boolean, default: false }
}, { timestamps: true })

commissionSchema.index({ agentId: 1 })
commissionSchema.index({ status: 1 })
commissionSchema.index({ applicationId: 1 })
commissionSchema.index({ paymentId: 1 })
commissionSchema.index({ paymentId: 1, applicationId: 1 }, { unique: true })

const Commission = mongoose.model('Commission', commissionSchema)
module.exports = Commission
