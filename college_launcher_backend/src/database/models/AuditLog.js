const mongoose = require('mongoose')
const { Schema } = mongoose
const { AUDIT_ACTIONS, AUDIT_TYPES } = require('../../config/constants')

const auditLogSchema = new Schema({
  userId:      { type: Schema.Types.ObjectId, ref: 'User' },
  action:      { type: String, required: true },
  type:        { type: String, required: true },
  description: String,
  metadata:    Schema.Types.Mixed,
  ipAddress:   String,
  userAgent:   String
}, { timestamps: true })

auditLogSchema.index({ userId: 1 })
auditLogSchema.index({ action: 1 })
auditLogSchema.index({ type: 1 })
auditLogSchema.index({ createdAt: -1 })

const AuditLog = mongoose.model('AuditLog', auditLogSchema)
module.exports = { AuditLog, AUDIT_ACTIONS, AUDIT_TYPES }
