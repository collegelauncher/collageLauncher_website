const mongoose = require('mongoose')
const { Schema } = mongoose

const kycSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  documents: [{
    type:           { type: String, enum: ['aadhaar','pan','passport','voter_id','driving_license','bank_statement'], required: true },
    documentNumber: String,
    documentUrl:    { type: String, required: true },
    backUrl:        String,
    status:         { type: String, enum: ['pending','approved','rejected'], default: 'pending' },
    rejectedReason: String
  }],
  status:          { type: String, enum: ['not_submitted','pending','approved','rejected'], default: 'not_submitted' },
  submittedAt:     Date,
  approvedAt:      Date,
  approvedBy:      { type: Schema.Types.ObjectId, ref: 'User' },
  lastReviewedAt:  Date,
  lastReviewedBy:  { type: Schema.Types.ObjectId, ref: 'User' },
  rejectedReason:  String,
  rejectionNotes:  String
}, { timestamps: true })

kycSchema.index({ userId: 1 }, { unique: true })
kycSchema.index({ status: 1 })

const KYC = mongoose.model('KYC', kycSchema)
module.exports = KYC
