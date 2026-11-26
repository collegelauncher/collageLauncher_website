const mongoose = require('mongoose')
const { Schema } = mongoose

const paymentGatewaySettingsSchema = new Schema({
  key:               { type: String, required: true, unique: true, default: 'payment-gateway' },
  razorpayKeyId:     String,
  razorpayKeySecret: { type: String, select: false },
  isActive:          { type: Boolean, default: false },
  testMode:          { type: Boolean, default: true },
  defaultGateway:    { type: String, default: 'razorpay' }
}, { timestamps: true })

const PaymentGatewaySettings = mongoose.model('PaymentGatewaySettings', paymentGatewaySettingsSchema)
module.exports = PaymentGatewaySettings
