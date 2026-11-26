const mongoose = require('mongoose')
const { Schema } = mongoose

const platformSettingsSchema = new Schema({
  key:                       { type: String, required: true, unique: true, default: 'platform' },
  maintenanceMode:           { type: Boolean, default: false },
  allowRegistration:         { type: Boolean, default: true },
  requireEmailVerification:  { type: Boolean, default: false },
  referralEnabled:           { type: Boolean, default: true },
  allowSocialLogin:          { type: Boolean, default: false },
  defaultUserRole:           { type: String, default: 'student' },
  sessionTimeout:            { type: Number, default: 3600 },
  features: [{
    name:        String,
    isEnabled:   Boolean,
    description: String
  }]
}, { timestamps: true })

const PlatformSettings = mongoose.model('PlatformSettings', platformSettingsSchema)
module.exports = PlatformSettings
