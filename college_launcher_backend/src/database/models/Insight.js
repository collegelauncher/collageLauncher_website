const mongoose = require('mongoose')

const insightSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['platform_overview', 'college_recommendation', 'lead_analysis', 'weekly_summary'],
    required: true
  },
  data: mongoose.Schema.Types.Mixed,
  generatedAt: {
    type: Date,
    default: Date.now
  },
  source: {
    type: String,
    enum: ['openai', 'gemini', 'fallback'],
    default: 'fallback'
  },
  relatedId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student'
  },
  isRead: {
    type: Boolean,
    default: false
  }
}, { timestamps: true })

insightSchema.index({ type: 1, generatedAt: -1 })
insightSchema.index({ relatedId: 1 })

module.exports = mongoose.model('Insight', insightSchema)