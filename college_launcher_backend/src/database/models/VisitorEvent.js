const mongoose = require('mongoose');
const { Schema } = mongoose;

const visitorEventSchema = new Schema({
  visitorId: { type: String, required: true, index: true },
  sessionId: { type: Schema.Types.ObjectId, ref: 'VisitorSession' },
  leadId: { type: Schema.Types.ObjectId, ref: 'Lead', index: true },
  userId: { type: Schema.Types.ObjectId, ref: 'User' },
  eventType: { 
    type: String, 
    enum: ['page_view', 'search', 'college_view', 'course_view', 'enquiry_submit', 'click', 'form_start'],
    required: true,
    index: true
  },
  url: String,
  path: String,
  title: String,
  collegeId: { type: Schema.Types.ObjectId, ref: 'College', index: true },
  collegeName: String,
  courseName: String,
  category: String,
  durationSeconds: { type: Number, default: 0 },
  metadata: { type: Schema.Types.Mixed },
  timestamp: { type: Date, default: Date.now, index: true }
}, { timestamps: true });

module.exports = mongoose.model('VisitorEvent', visitorEventSchema);
