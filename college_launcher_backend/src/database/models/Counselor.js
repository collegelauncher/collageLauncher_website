// src/database/models/Counselor.js
const mongoose = require('mongoose');
const { ROLES } = require('../../config/constants');

const counselorSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    // Counselor-specific fields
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
      default: '',
    },
    address: {
      type: String,
      default: '',
    },
    city: {
      type: String,
      default: '',
    },
    state: {
      type: String,
      default: '',
    },
    country: {
      type: String,
      default: 'India',
    },
    pincode: {
      type: String,
      default: '',
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    deletedAt: Date,
    lastAssignedLeadAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true,
  }
);

// Indexes for frequently queried fields
counselorSchema.index({ employeeId: 1 });
counselorSchema.index({ userId: 1 });
counselorSchema.index({ department: 1 });
counselorSchema.index({ isDeleted: 1 });

// Virtual for full name (we'll get from user)
counselorSchema.virtual('fullName').get(function () {
  // This will be populated when we populate userId
  if (this.userId && this.userId.name) {
    return this.userId.name;
  }
  return null;
});

// Soft delete plugin
counselorSchema.pre(/^find/, function (next) {
  this.where({ isDeleted: { $ne: true } });
  next();
});

counselorSchema.methods.softDelete = function () {
  this.isDeleted = true;
  this.deletedAt = Date.now();
};

module.exports = mongoose.model('Counselor', counselorSchema);