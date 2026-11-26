const mongoose = require('mongoose')
const { Schema } = mongoose

const ticketSchema = new Schema({
  subject:     { type: String, required: true },
  description: { type: String, required: true },
  category:    { type: String, enum: ['technical','payment','application','college','counseling','general','other'], default: 'general' },
  priority:    { type: String, enum: ['low','medium','high','urgent'], default: 'medium' },
  status:      { type: String, enum: ['open','in_progress','pending','resolved','closed'], default: 'open' },
  createdBy:   { type: Schema.Types.ObjectId, ref: 'User', required: true },
  assignedTo:  { type: Schema.Types.ObjectId, ref: 'User' },
  assignedAt:  Date,
  resolvedAt:  Date,
  closedAt:    Date,
  tags:        [String],
  isDeleted:   { type: Boolean, default: false },
  replies: [{
    message:   { type: String, required: true },
    repliedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    internal:  { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now }
  }]
}, { timestamps: true })

ticketSchema.index({ createdBy: 1 })
ticketSchema.index({ status: 1 })
ticketSchema.index({ priority: 1 })
ticketSchema.index({ assignedTo: 1 })

const Ticket = mongoose.model('Ticket', ticketSchema)
module.exports = Ticket
