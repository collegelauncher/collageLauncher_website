const mongoose = require('mongoose')
const { Schema } = mongoose

const documentSchema = new Schema({
  studentId:       { type: Schema.Types.ObjectId, ref: 'User', required: true },
  applicationId:   { type: Schema.Types.ObjectId, ref: 'Application' },
  type: {
    type: String,
    enum: ['marksheet_10','marksheet_12','graduation','id_proof','photo','income_certificate','caste_certificate','migration','other'],
    required: true
  },
  name:            { type: String, required: true },
  fileUrl:         { type: String, required: true },
  fileSize:        Number,
  mimeType:        String,
  status:          { type: String, enum: ['pending','verified','rejected'], default: 'pending' },
  verifiedAt:      Date,
  verifiedBy:      { type: Schema.Types.ObjectId, ref: 'User' },
  rejectionReason: String,
  isDeleted:       { type: Boolean, default: false }
}, { timestamps: true })

documentSchema.index({ studentId: 1 })
documentSchema.index({ applicationId: 1 })
documentSchema.index({ status: 1 })
documentSchema.index({ isDeleted: 1 })

const Document = mongoose.model('Document', documentSchema)
module.exports = Document
