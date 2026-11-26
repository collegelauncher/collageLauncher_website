const mongoose = require('mongoose')
const { Schema } = mongoose

const leadSchema = new Schema({
  name:   { type: String, required: true, trim: true },
  email:  { type: String, lowercase: true, trim: true },
  phone:  { type: String, required: true, trim: true },
  visitorId: { type: String, index: true },
  matchScore: Number,
  leadScore: { type: Number, default: 0, index: true },
  journeyStep: { type: Number, default: 0 },
  counselorAssignedAt: Date,
  historyMerged: { type: Boolean, default: false },
  source: {
    type: String,
    default: 'website',
    trim: true
  },
  campaignId:      { type: Schema.Types.ObjectId, ref: 'Campaign' },
  collegeInterest: [{ type: Schema.Types.ObjectId, ref: 'College' }],
  courseInterest:  String,
  collegeName:     String,
  courseName:      String,
  userId:          { type: Schema.Types.ObjectId, ref: 'User' },
  location: {
    country:  String,
    state:    String,
    district: String,
    city:     String
  },
  budget:          String,
  preferredCountry: String,
  course:           String,
  intake:           String,
  qualification:    String,
  leadType:         String,
  message:          String,
  percentage:       String,
  income:           String,
  scholarship:      String,
  country:          String,
  status: {
    type: String,
    enum: ['new','contacted','qualified','converted','lost'],
    default: 'new'
  },
  assignedTo:      { type: Schema.Types.ObjectId, ref: 'User' },
  convertedAt:     Date,
  nextFollowUpDate: Date,
  lastReminderSentAt: Date,
  notes: [{
    note:    String,
    addedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    addedAt: { type: Date, default: Date.now }
  }],
  lastContactedAt: Date,
  isDeleted:       { type: Boolean, default: false },
  deletedAt:       Date
}, { timestamps: true })

leadSchema.index({ status: 1 })
leadSchema.index({ assignedTo: 1 })
leadSchema.index({ nextFollowUpDate: 1 })
leadSchema.index({ source: 1 })
leadSchema.index({ isDeleted: 1 })

const Lead = mongoose.model('Lead', leadSchema)
module.exports = Lead
