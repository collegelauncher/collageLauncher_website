const bcrypt = require('bcryptjs')
const mongoose = require('mongoose')

const generateOTP = (length = 6) => {
  let otp = ''
  for (let i = 0; i < length; i++) otp += Math.floor(Math.random() * 10).toString()
  return otp
}

const hashOTP = (otp) => bcrypt.hash(otp, 10)

const generateInvoiceNumber = () => {
  const year = new Date().getFullYear()
  return 'INV-' + year + '-' + String(Math.floor(Math.random() * 99999)).padStart(5, '0')
}

const generateReferralCode = (userId) => {
  return 'REF-' + userId.toString().slice(-6).toUpperCase() + '-' +
    Math.random().toString(36).slice(-4).toUpperCase()
}

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id)

const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next)

const sanitizePhone = (phone) => {
  if (!phone) return ''
  phone = phone.replace(/[\s\-]/g, '')
  if (phone.startsWith('+91')) phone = phone.slice(3)
  if (phone.startsWith('91') && phone.length === 12) phone = phone.slice(2)
  return phone.slice(-10)
}

module.exports = {
  generateOTP, hashOTP, generateInvoiceNumber,
  generateReferralCode, isValidObjectId, asyncHandler, sanitizePhone
}