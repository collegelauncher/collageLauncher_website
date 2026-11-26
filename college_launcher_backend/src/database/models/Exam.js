const mongoose = require('mongoose')
const { Schema } = mongoose

const importantDateSchema = new Schema({
  label: { type: String, required: true },
  date:  { type: String, required: true }
}, { _id: false })

const examSchema = new Schema({
  name:           { type: String, required: true, trim: true },
  slug:           { type: String, required: true, unique: true, lowercase: true, trim: true },
  fullName:       { type: String, required: true, trim: true },
  description:    { type: String, required: true },
  image:          String,
  category:       { type: String, enum: ['engineering', 'medical', 'management', 'law', 'general'], required: true },
  conductingBody: { type: String, required: true },
  examLevel:      { type: String, enum: ['National', 'State', 'University', 'Institute'], default: 'National' },
  frequency:      { type: String, enum: ['Annual', 'Biannual', 'Once', 'Monthly'], default: 'Annual' },
  applicationFee: { type: String, default: 'Free' },
  eligibility:    [String],
  syllabus:       [String],
  importantDates: [importantDateSchema],
  website:        String,
  rating:         { type: Number, default: 0 },
  reviews:        { type: Number, default: 0 },
  isDeleted:      { type: Boolean, default: false }
}, { timestamps: true })

const Exam = mongoose.model('Exam', examSchema)
module.exports = Exam
