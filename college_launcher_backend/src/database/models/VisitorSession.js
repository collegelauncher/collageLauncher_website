const mongoose = require('mongoose');
const { Schema } = mongoose;

const visitorSessionSchema = new Schema({
  visitorId: { type: String, required: true, index: true },
  cookieId: { type: String, required: true, index: true },
  userId: { type: Schema.Types.ObjectId, ref: 'User' },
  leadId: { type: Schema.Types.ObjectId, ref: 'Lead', index: true },
  ipAddress: String,
  userAgent: String,
  deviceType: { type: String, enum: ['desktop', 'mobile', 'tablet'], default: 'desktop' },
  location: {
    country: String,
    state: String,
    city: String
  },
  firstSeenAt: { type: Date, default: Date.now },
  lastSeenAt: { type: Date, default: Date.now },
  totalVisits: { type: Number, default: 1 },
  pagesViewedCount: { type: Number, default: 0 },
  interests: {
    courses: [String],
    colleges: [{ type: Schema.Types.ObjectId, ref: 'College' }],
    cities: [String]
  }
}, { timestamps: true });

module.exports = mongoose.model('VisitorSession', visitorSessionSchema);
