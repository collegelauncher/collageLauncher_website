const mongoose = require('mongoose');
const { Schema } = mongoose;

const automationRuleSchema = new Schema({
  name: { type: String, required: true },
  triggerEvent: { type: String, required: true }, // e.g. 'lead.created', 'college.viewed', 'admission.deadline'
  conditions: { type: Schema.Types.Mixed }, // Key-value filters, e.g. { courseInterest: 'B.Tech', leadScore: { $gte: 20 } }
  actions: [{
    type: { type: String, enum: ['notification', 'assign_counselor'] },
    payload: Schema.Types.Mixed, // e.g. { template: 'welcome_day_0', channel: 'whatsapp' }
    delayMinutes: { type: Number, default: 0 } // 0 means immediate execution
  }],
  isActive: { type: Boolean, default: true },
  cooldownMinutes: { type: Number, default: 0 }, // Prevent rule from firing repeatedly on same lead
  isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

automationRuleSchema.index({ triggerEvent: 1, isActive: 1, isDeleted: 1 });

module.exports = mongoose.model('AutomationRule', automationRuleSchema);
