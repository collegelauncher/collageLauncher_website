const mongoose = require('mongoose')
const { Schema } = mongoose

const applicationSchema = new Schema({
  studentId: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
  collegeId: { type: Schema.Types.ObjectId, ref: 'College', required: true },
  course:    { type: String, required: true },
  status: {
    type: String,
    enum: ['pending','reviewed','approved','rejected','admitted','enrolled','completed','withdrawn'],
    default: 'pending'
  },
  documents: [{
    type:       String,
    url:        { type: String, required: true },
    status:     { type: String, enum: ['pending','verified','rejected'], default: 'pending' },
    uploadedAt: { type: Date, default: Date.now }
  }],
  statusHistory: [{
    status:    { type: String, required: true },
    updatedAt: { type: Date, default: Date.now },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    remarks:   String
  }],
  assignedCounselor: { type: Schema.Types.ObjectId, ref: 'User' },
  referredBy:        { type: Schema.Types.ObjectId, ref: 'User' },
  paymentStatus:     { type: String, enum: ['pending','paid','refunded'], default: 'pending' },
  applicationFee:    { type: Number, default: 0 },
  admissionFee:      { type: Number, default: 0 },
  notes:             String,
  isDeleted:         { type: Boolean, default: false },
  deletedAt:         Date
}, { timestamps: true })

applicationSchema.index({ studentId: 1, collegeId: 1, course: 1 }, { unique: true })
applicationSchema.index({ status: 1 })
applicationSchema.index({ collegeId: 1 })
applicationSchema.index({ assignedCounselor: 1 })
applicationSchema.index({ isDeleted: 1 })

const Application = mongoose.model('Application', applicationSchema)
module.exports = Application
