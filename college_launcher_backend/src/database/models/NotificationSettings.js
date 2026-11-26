const mongoose = require('mongoose')
const { Schema } = mongoose

const notificationSettingsSchema = new Schema({
  key:             { type: String, required: true, unique: true, default: 'notification' },
  emailEnabled:    { type: Boolean, default: true },
  smsEnabled:      { type: Boolean, default: true },
  inAppEnabled:    { type: Boolean, default: true },
  pushEnabled:     { type: Boolean, default: false },
  channels: {
    marketing:     { type: Boolean, default: true },
    system:        { type: Boolean, default: true },
    security:      { type: Boolean, default: true },
    billing:       { type: Boolean, default: true }
  }
}, { timestamps: true })

const NotificationSettings = mongoose.model('NotificationSettings', notificationSettingsSchema)
module.exports = NotificationSettings
