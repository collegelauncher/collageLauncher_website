const mongoose = require('mongoose')
const { Schema } = mongoose

const reviewSchema = new Schema({
  studentId:  { type: Schema.Types.ObjectId, ref: 'Student', required: true },
  collegeId:  { type: Schema.Types.ObjectId, ref: 'College', required: true },
  rating:     { type: Number, required: true, min: 1, max: 5 },
  comment:    { type: String, required: true },
  status:     { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' }
}, { timestamps: true })

// A student can review a college only once
reviewSchema.index({ studentId: 1, collegeId: 1 }, { unique: true })
reviewSchema.index({ collegeId: 1 })

const Review = mongoose.model('Review', reviewSchema)
module.exports = Review
