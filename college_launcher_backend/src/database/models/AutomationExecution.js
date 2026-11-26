const mongoose = require('mongoose');
const { Schema } = mongoose;

const automationExecutionSchema = new Schema({
  ruleId: { type: Schema.Types.ObjectId, ref: 'AutomationRule', required: true },
  targetId: { type: Schema.Types.ObjectId, ref: 'Lead', required: true }, // Which Lead/Student this applies to
  actionType: { type: String, required: true },
  payload: { type: Schema.Types.Mixed }, // Dynamic context payload
  scheduledFor: { type: Date, required: true, index: true },
  status: { 
    type: String, 
    enum: ['pending', 'processing', 'completed', 'failed', 'skipped'], 
    default: 'pending', 
    index: true 
  },
  executionLog: { type: String }, // Error trace or success notes
  retries: { type: Number, default: 0 }
}, { timestamps: true });

// Used by node-cron to fetch pending jobs
automationExecutionSchema.index({ status: 1, scheduledFor: 1 });

module.exports = mongoose.model('AutomationExecution', automationExecutionSchema);
