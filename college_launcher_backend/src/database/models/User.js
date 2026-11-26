const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
const { ROLES, KYC_STATUS } = require('../../config/constants')

const { Schema } = mongoose

const userSchema = new Schema({
  name:                { type: String, required: true, trim: true },
  email:               { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone:               { type: String, required: true, unique: true, trim: true },
  password:            { type: String, required: true, minlength: 6, select: false },
  role:                { type: String, enum: Object.values(ROLES), default: ROLES.STUDENT },
  isActive:            { type: Boolean, default: true },
  isVerified:          { type: Boolean, default: false },
  isDeleted:           { type: Boolean, default: false },
  deletedAt:           Date,
  isBlocked:           { type: Boolean, default: false },
  forceLoggedOut:      { type: Boolean, default: false },
  refreshToken:        { type: String, select: false },
  refreshTokenExpires: { type: Date, select: false },
  avatar:              String,
  kycStatus:           { type: String, enum: Object.values(KYC_STATUS), default: KYC_STATUS.NOT_SUBMITTED },
  lastLogin:           Date,
  loginAttempts:       { type: Number, default: 0 },
  lockUntil:           Date,
  otp:                 { type: String, select: false },
  otpExpires:          { type: Date, select: false },
  otpPurpose:          { type: String, select: false },
  phoneOtp:            { type: String, select: false },
  phoneOtpExpires:     { type: Date, select: false },
  region:              String,
  specialization:      String,
  experience:          Number,
  bio:                 String,
  referralCode:        { type: String, unique: true, sparse: true }
}, { timestamps: true })

userSchema.index({ email: 1 }, { unique: true })
userSchema.index({ phone: 1 }, { unique: true })
userSchema.index({ role: 1 })
userSchema.index({ isActive: 1 })
userSchema.index({ isDeleted: 1 })
userSchema.index({ referralCode: 1 }, { unique: true, sparse: true })

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next()
  this.password = await bcrypt.hash(this.password, 12)
  next()
})

userSchema.methods.comparePassword = async function (candidate) {
  return bcrypt.compare(candidate, this.password)
}

userSchema.methods.isLocked = function () {
  return !!(this.lockUntil && this.lockUntil > Date.now())
}

userSchema.methods.incrementLoginAttempts = async function () {
  this.loginAttempts += 1
  if (this.loginAttempts >= 5) {
    this.lockUntil = new Date(Date.now() + 2 * 60 * 60 * 1000)
  }
  await this.save()
}

const User = mongoose.model('User', userSchema)
module.exports = User
