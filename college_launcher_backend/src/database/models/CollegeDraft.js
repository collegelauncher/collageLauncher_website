const mongoose = require('mongoose')
const { Schema } = mongoose

const collegeDraftSchema = new Schema({
  userId:    { type: Schema.Types.ObjectId, ref: 'User', required: true },
  collegeId: { type: Schema.Types.ObjectId, ref: 'College', default: null }, // optional: present if editing an existing profile
  formData:  { type: Schema.Types.Mixed, required: true },
  lastSavedAt: { type: Date, default: Date.now }
}, { timestamps: true })

// Ensure that a user can have at most one draft for a specific college (or one for new college creation, where collegeId is null)
collegeDraftSchema.index({ userId: 1, collegeId: 1 }, { unique: true })

const CollegeDraft = mongoose.model('CollegeDraft', collegeDraftSchema)
module.exports = CollegeDraft
