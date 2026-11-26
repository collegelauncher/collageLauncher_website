const mongoose = require('mongoose')
const { Schema } = mongoose

const draftItemSchema = new Schema({
  collegeId:      { type: Schema.Types.ObjectId, ref: 'College', required: true },
  course:         { type: String, required: true },
  notes:          String,
  applicationFee: { type: Number, default: 1000 }
}, { _id: false })

const applicationDraftSchema = new Schema({
  studentId:     { type: Schema.Types.ObjectId, ref: 'Student', required: true },
  items:         [draftItemSchema],
  totalAmount:   { type: Number, default: 0 },
  paymentStatus: { type: String, enum: ['pending', 'paid'], default: 'pending' },
  isSubmitted:   { type: Boolean, default: false },
  submittedAt:   Date,
  paymentId:     { type: Schema.Types.ObjectId, ref: 'Payment' }
}, { timestamps: true })

applicationDraftSchema.index({ studentId: 1 })

const ApplicationDraft = mongoose.model('ApplicationDraft', applicationDraftSchema)
module.exports = ApplicationDraft
