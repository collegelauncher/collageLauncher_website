// src/database/models/Agent.js
const mongoose = require('mongoose');
const { ROLES } = require('../../config/constants');

const agentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    // Agent-specific fields
    employeeId: {
      type: String,
      required: [true, 'Please add employee ID'],
      unique: true,
      trim: true,
    },
    department: {
      type: String,
      required: [true, 'Please add department'],
      trim: true,
    },
    specialization: {
      type: String,
      trim: true,
    },
    phoneNumber: {
      type: String,
      required: [true, 'Please add phone number'],
    },
    address: {
      type: String,
      required: [true, 'Please add address'],
    },
    city: {
      type: String,
      required: [true, 'Please add city'],
    },
    state: {
      type: String,
      required: [true, 'Please add state'],
    },
    country: {
      type: String,
      required: [true, 'Please add country'],
      default: 'India',
    },
    pincode: {
      type: String,
      required: [true, 'Please add pincode'],
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    deletedAt: Date,
  },
  {
    timestamps: true,
  }
);

// Indexes for frequently queried fields
agentSchema.index({ employeeId: 1 });
agentSchema.index({ userId: 1 });
agentSchema.index({ department: 1 });
agentSchema.index({ isDeleted: 1 });

// Virtual for full name (we'll get from user)
agentSchema.virtual('fullName').get(function () {
  // This will be populated when we populate userId
  if (this.userId && this.userId.name) {
    return this.userId.name;
  }
  return null;
});

// Soft delete plugin
agentSchema.pre(/^find/, function (next) {
  this.where({ isDeleted: { $ne: true } });
  next();
});

agentSchema.methods.softDelete = function () {
  this.isDeleted = true;
  this.deletedAt = Date.now();
};

module.exports = mongoose.model('Agent', agentSchema);