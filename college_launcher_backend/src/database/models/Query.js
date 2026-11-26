const mongoose = require('mongoose')
const { Schema } = mongoose

const querySchema = new Schema({
  name:       { type: String, required: true },
  email:      { type: String, required: true, lowercase: true },
  phone:      String,
  subject:    String,
  message:    { type: String, required: true },
  category:   { type: String, enum: ['admissions','fees','courses','campus','other'], default: 'other' },
  status:     { type: String, enum: ['open','in_progress','resolved','closed'], default: 'open' },
  userId:     { type: Schema.Types.ObjectId, ref: 'User' },
  assignedTo: { type: Schema.Types.ObjectId, ref: 'User' },
  resolvedAt: Date,
  resolvedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  response:   String,
  replies: [{
    message:   { type: String, required: true },
    repliedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    createdAt: { type: Date, default: Date.now }
  }]
}, { timestamps: true })

querySchema.index({ status: 1 })
querySchema.index({ assignedTo: 1 })

const Query = mongoose.model('Query', querySchema)
module.exports = Query
