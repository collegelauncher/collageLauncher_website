const mongoose = require('mongoose')
const { Schema } = mongoose

const notificationSchema = new Schema({
  userId:    { type: Schema.Types.ObjectId, ref: 'User', required: true },
  title:     { type: String, required: true },
  message:   { type: String, required: true },
  type:      { type: String, enum: ['system','application','payment','commission','alert','kyc','lead','bulk','scheduled','info','warning','success'], default: 'system' },
  isRead:    { type: Boolean, default: false },
  readAt:    Date,
  metadata:  Schema.Types.Mixed,
  isDeleted: { type: Boolean, default: false },
  scheduledAt: Date,
  status: String
}, { timestamps: true })

notificationSchema.index({ userId: 1 })
notificationSchema.index({ isRead: 1 })
notificationSchema.index({ isDeleted: 1 })

const Notification = mongoose.model('Notification', notificationSchema)
module.exports = Notification
