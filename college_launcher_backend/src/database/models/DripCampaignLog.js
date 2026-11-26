const mongoose = require('mongoose');
const { Schema } = mongoose;

const dripCampaignLogSchema = new Schema({
  leadId: { type: Schema.Types.ObjectId, ref: 'Lead', required: true, index: true },
  collegeId: { type: Schema.Types.ObjectId, ref: 'College' },
  courseName: String,
  dayOffset: { type: Number, required: true, enum: [0, 2, 5, 10] }, // Day 0, Day 2, Day 5, Day 10
  channel: { type: String, enum: ['whatsapp', 'email', 'sms'], default: 'whatsapp' },
  templateName: String,
  messageContent: String,
  status: { type: String, enum: ['pending', 'sent', 'failed', 'delivered', 'read'], default: 'pending' },
  sentAt: Date,
  responseData: { type: Schema.Types.Mixed }
}, { timestamps: true });

module.exports = mongoose.model('DripCampaignLog', dripCampaignLogSchema);
