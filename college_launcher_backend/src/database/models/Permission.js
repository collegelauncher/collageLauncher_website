const mongoose = require('mongoose')
const { Schema } = mongoose

const permissionSchema = new Schema({
  name:        { type: String, required: true, unique: true },
  category:    { type: String, required: true },
  description: String,
  isActive:    { type: Boolean, default: true }
}, { timestamps: true })

permissionSchema.index({ name: 1 }, { unique: true })
permissionSchema.index({ category: 1 })

const Permission = mongoose.model('Permission', permissionSchema)
module.exports = Permission
