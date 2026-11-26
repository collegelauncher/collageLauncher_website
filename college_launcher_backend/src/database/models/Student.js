const mongoose = require('mongoose')
const { Schema } = mongoose

const studentSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  // In database/models/Student.js
  rollNumber: {
    type: String,
    unique: true,
    sparse: true,  // ← allows multiple documents to have no rollNumber
    trim: true,
  },
  dateOfBirth: Date,
  gender: { type: String, enum: ['male', 'female', 'other', 'prefer_not_to_say'] },
  address: {
    street: String,
    city: String,
    state: String,
    district: String,
    pincode: String,
    country: { type: String, default: 'India' }
  },
  academicDetails: {
    tenth: {
      marks: Number,
      percentage: Number,
      board: String,
      year: Number,
      school: String
    },
    twelfth: {
      marks: Number,
      percentage: Number,
      board: String,
      year: Number,
      college: String,
      stream: String
    },
    graduation: {
      degree: String,
      college: String,
      year: Number,
      percentage: Number,
      specialization: String
    }
  },
  preferences: {
    courseInterest: [String],
    streamInterest: String,
    preferredMode: String,
    budget: {
      min: Number,
      max: Number
    },
    preferredLocations: [String]
  },
  assignedCounselorId: { type: Schema.Types.ObjectId, ref: 'User' },
  referredBy: { type: Schema.Types.ObjectId, ref: 'User' },
  isDeleted: { type: Boolean, default: false },
  deletedAt: Date
}, { timestamps: true })

studentSchema.index({ userId: 1 }, { unique: true })
studentSchema.index({ rollNumber: 1 }, { unique: true, sparse: true })
studentSchema.index({ assignedCounselorId: 1 })
studentSchema.index({ referredBy: 1 })
studentSchema.index({ isDeleted: 1 })

const Student = mongoose.model('Student', studentSchema)
module.exports = Student
