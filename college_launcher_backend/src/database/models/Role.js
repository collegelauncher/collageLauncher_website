const mongoose = require('mongoose')
const { Schema } = mongoose

const roleSchema = new Schema({
  name:        { type: String, required: true, uppercase: true, unique: true },
  value:       { type: String, required: true, lowercase: true, unique: true },
  permissions: [String],
  description: String,
  isSystem:    { type: Boolean, default: false },
  isActive:    { type: Boolean, default: true },
  createdBy:   { type: Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true })

roleSchema.index({ value: 1 }, { unique: true })
roleSchema.index({ isActive: 1 })

const Role = mongoose.model('Role', roleSchema)
module.exports = Role
