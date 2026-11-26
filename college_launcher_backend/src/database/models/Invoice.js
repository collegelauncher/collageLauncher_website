const mongoose = require('mongoose')
const { Schema } = mongoose

const invoiceSchema = new Schema({
  invoiceNumber: { type: String, unique: true },
  type:          { type: String, enum: ['invoice','refund','credit_note'], default: 'invoice' },
  userId:        { type: Schema.Types.ObjectId, ref: 'User' },
  items: [{
    description: { type: String, required: true },
    quantity:    { type: Number, default: 1 },
    unitPrice:   { type: Number, required: true },
    amount:      { type: Number, required: true }
  }],
  subtotal:  { type: Number, required: true },
  taxRate:   { type: Number, default: 18 },
  tax:       { type: Number, default: 0 },
  total:     { type: Number, required: true },
  status:    { type: String, enum: ['draft','pending','paid','unpaid','cancelled'], default: 'pending' },
  dueDate:   Date,
  paidAt:    Date,
  notes:     String,
  pdfUrl:    String,
  metadata:  Schema.Types.Mixed,
  isDeleted: { type: Boolean, default: false }
}, { timestamps: true })

invoiceSchema.pre('save', async function (next) {
  if (this.isNew && !this.invoiceNumber) {
    const year = new Date().getFullYear()
    this.invoiceNumber = 'INV-' + year + '-' + String(Math.floor(Math.random() * 99999)).padStart(5, '0')
  }
  next()
})

invoiceSchema.index({ userId: 1 })
invoiceSchema.index({ status: 1 })
invoiceSchema.index({ invoiceNumber: 1 }, { unique: true })

const Invoice = mongoose.model('Invoice', invoiceSchema)
module.exports = Invoice
