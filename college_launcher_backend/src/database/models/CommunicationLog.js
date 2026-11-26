const mongoose = require('mongoose');
const { Schema } = mongoose;

const communicationLogSchema = new Schema({
  leadId: { type: Schema.Types.ObjectId, ref: 'Lead', index: true, required: true },
  type: { 
    type: String, 
    enum: ['whatsapp', 'email', 'sms', 'call'],
    required: true
  },
  direction: {
    type: String,
    enum: ['inbound', 'outbound'],
    required: true
  },
  senderId: { 
    type: Schema.Types.ObjectId, 
    ref: 'User',
    default: null // null implies system/automation generated
  },
  content: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'sent', 'delivered', 'failed', 'read'],
    default: 'sent'
  },
  metadata: {
    type: Schema.Types.Mixed,
    default: {}
  }
}, { timestamps: true });

module.exports = mongoose.model('CommunicationLog', communicationLogSchema);

