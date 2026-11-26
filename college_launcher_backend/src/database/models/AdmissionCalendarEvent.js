const mongoose = require('mongoose');
const { Schema } = mongoose;

const admissionCalendarEventSchema = new Schema({
  collegeId: { type: Schema.Types.ObjectId, ref: 'College', required: true, index: true },
  courseName: { type: String, required: true },
  academicYear: { type: String, default: '2026-2027' },
  admissionStartDate: { type: Date, required: true },
  admissionEndDate: { type: Date, required: true, index: true },
  examDate: Date,
  counsellingDate: Date,
  entranceExamsAccepted: [String],
  totalSeats: Number,
  eligibilityCriteria: String,
  status: { type: String, enum: ['upcoming', 'active', 'closing_soon', 'closed'], default: 'active' }
}, { timestamps: true });

module.exports = mongoose.model('AdmissionCalendarEvent', admissionCalendarEventSchema);
