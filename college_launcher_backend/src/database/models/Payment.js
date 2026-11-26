const mongoose = require('mongoose')
const { Schema } = mongoose

const paymentSchema = new Schema({
  userId:            { type: Schema.Types.ObjectId, ref: 'User', required: true },
  applicationId:     { type: Schema.Types.ObjectId, ref: 'Application' },
  amount:            { type: Number, required: true },
  currency:          { type: String, default: 'INR' },
  status:            { type: String, enum: ['pending','success','failed','refunded','partially_refunded'], default: 'pending' },
  paymentId:         { type: String, unique: true, sparse: true },
  razorpayOrderId:   String,
  razorpayPaymentId: String,
  razorpaySignature: String,
  paymentType:       { type: String, enum: ['application_fee','admission_fee','counseling_fee','listing_fee','commission','refund'] },
  gateway:           { type: String, enum: ['razorpay','manual'], default: 'razorpay' },
  metadata:          { type: Schema.Types.Mixed, default: {} },
  refundId:          String,
  refundAmount:      Number,
  refundedAt:        Date,
  refundReason:      String,
  isDeleted:         { type: Boolean, default: false },
  deletedAt:         Date
}, { timestamps: true })

paymentSchema.index({ userId: 1 })
paymentSchema.index({ status: 1 })
paymentSchema.index({ applicationId: 1 })
paymentSchema.index({ isDeleted: 1 })

const Payment = mongoose.model('Payment', paymentSchema)
module.exports = Payment
