const mongoose = require('mongoose')
const User = require('../../database/models/User')
const Student = require('../../database/models/Student')
const College = require('../../database/models/College')
const Application = require('../../database/models/Application')
const Payment = require('../../database/models/Payment')
const Invoice = require('../../database/models/Invoice')
const Commission = require('../../database/models/Commission')
const CommissionRule = require('../../database/models/CommissionRule')
const CommissionSettings = require('../../database/models/CommissionSettings')
const Wallet = require('../../database/models/Wallet')
const Withdrawal = require('../../database/models/Withdrawal')
const Transaction = require('../../database/models/Transaction')
const Notification = require('../../database/models/Notification')
const { AuditLog, AUDIT_ACTIONS, AUDIT_TYPES } = require('../../database/models/AuditLog')
const { applyPaginationAndFilter, paginatedResponse } = require('../../common/utils/pagination')
const { isValidObjectId, generateInvoiceNumber } = require('../../common/utils/helpers')
const { generateCsv } = require('../../common/utils/csvUtil')
const { ROLES } = require('../../config/constants')
const paymentService = require('../../shared-services/payment.service')
const logger = require('../../config/logger')

class FinanceService {

  // ─────────────────────────────────────────────────────────────
  // SECTION 1: DASHBOARD
  // ─────────────────────────────────────────────────────────────

  async getDashboard(financeUserId) {
    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const startOfYear  = new Date(now.getFullYear(), 0, 1)

    const [
      totalPayments, successPayments, pendingPayments, failedPayments,
      revenueThisMonth, revenueThisYear,
      pendingCommissions, approvedCommissions,
      pendingCommissionAmount, approvedCommissionAmount,
      pendingPayouts, pendingPayoutAmount,
      totalInvoices, unpaidInvoices, unpaidAmount,
      pendingRefunds
    ] = await Promise.all([
      Payment.countDocuments({ isDeleted: false }),
      Payment.countDocuments({ status: 'success', isDeleted: false }),
      Payment.countDocuments({ status: 'pending', isDeleted: false }),
      Payment.countDocuments({ status: 'failed',  isDeleted: false }),
      Payment.aggregate([
        { $match: { status: 'success', isDeleted: false, createdAt: { $gte: startOfMonth } } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      Payment.aggregate([
        { $match: { status: 'success', isDeleted: false, createdAt: { $gte: startOfYear } } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      Commission.countDocuments({ status: 'pending',  isDeleted: false }),
      Commission.countDocuments({ status: 'approved', isDeleted: false }),
      Commission.aggregate([
        { $match: { status: 'pending', isDeleted: false } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      Commission.aggregate([
        { $match: { status: 'approved', isDeleted: false } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      Withdrawal.countDocuments({ status: 'pending', isDeleted: false }),
      Withdrawal.aggregate([
        { $match: { status: 'pending', isDeleted: false } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      Invoice.countDocuments({ isDeleted: false }),
      Invoice.countDocuments({ status: { $in: ['pending', 'unpaid'] }, isDeleted: false }),
      Invoice.aggregate([
        { $match: { status: { $in: ['pending', 'unpaid'] }, isDeleted: false } },
        { $group: { _id: null, total: { $sum: '$total' } } }
      ]),
      Invoice.countDocuments({ type: 'refund', status: 'pending', isDeleted: false })
    ])

    // Monthly revenue trend (last 6 months)
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1)
    const monthlyRevenue = await Payment.aggregate([
      { $match: { status: 'success', isDeleted: false, createdAt: { $gte: sixMonthsAgo } } },
      { $group: {
        _id:    { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
        amount: { $sum: '$amount' },
        count:  { $sum: 1 }
      }},
      { $sort: { _id: 1 } }
    ])

    // Recent payments (last 5)
    const recentPayments = await Payment.find({ isDeleted: false })
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .limit(5)
      .select('amount status paymentType createdAt userId')

    return {
      stats: {
        payments: {
          total: totalPayments,
          success: successPayments,
          pending: pendingPayments,
          failed:  failedPayments,
          revenueThisMonth: revenueThisMonth[0]?.total || 0,
          revenueThisYear:  revenueThisYear[0]?.total  || 0
        },
        commissions: {
          pendingCount:  pendingCommissions,
          approvedCount: approvedCommissions,
          pendingAmount:  pendingCommissionAmount[0]?.total  || 0,
          approvedAmount: approvedCommissionAmount[0]?.total || 0
        },
        payouts: {
          pendingCount:  pendingPayouts,
          pendingAmount: pendingPayoutAmount[0]?.total || 0
        },
        invoices: {
          total:       totalInvoices,
          unpaidCount:  unpaidInvoices,
          unpaidAmount: unpaidAmount[0]?.total || 0
        },
        refunds: { pendingCount: pendingRefunds }
      },
      monthlyRevenue,
      recentPayments
    }
  }

  // ─────────────────────────────────────────────────────────────
  // SECTION 2: PAYMENT MANAGEMENT
  // ─────────────────────────────────────────────────────────────

  async getPayments(queryParams) {
    const baseQuery = { isDeleted: false }
    if (queryParams.status)      baseQuery.status      = queryParams.status
    if (queryParams.paymentType) baseQuery.paymentType = queryParams.paymentType
    if (queryParams.gateway)     baseQuery.gateway     = queryParams.gateway

    if (queryParams.search) {
      const matchUsers = await User.find({
        $or: [
          { name:  new RegExp(queryParams.search, 'i') },
          { email: new RegExp(queryParams.search, 'i') },
          { phone: new RegExp(queryParams.search, 'i') }
        ]
      }).select('_id')
      baseQuery.userId = { $in: matchUsers.map(u => u._id) }
    }

    if (queryParams.startDate || queryParams.endDate) {
      baseQuery.createdAt = {}
      if (queryParams.startDate) baseQuery.createdAt.$gte = new Date(queryParams.startDate)
      if (queryParams.endDate)   baseQuery.createdAt.$lte = new Date(queryParams.endDate)
    }

    const { filter, skip, limit, sort } = applyPaginationAndFilter(baseQuery, queryParams)

    const [payments, total] = await Promise.all([
      Payment.find(filter)
        .populate('userId', 'name email phone')
        .populate({
          path: 'applicationId',
          select: 'course status',
          populate: { path: 'collegeId', select: 'name' }
        })
        .sort(sort).skip(skip).limit(limit),
      Payment.countDocuments(filter)
    ])

    // Summary stats on page 1 only
    let summary = null
    if (!queryParams.page || parseInt(queryParams.page) === 1) {
      const stats = await Payment.aggregate([
        { $match: { isDeleted: false } },
        { $group: { _id: '$status', count: { $sum: 1 }, amount: { $sum: '$amount' } } }
      ])
      const sMap = {}
      stats.forEach(s => { sMap[s._id] = { count: s.count, amount: s.amount } })
      summary = {
        success:  { count: sMap.success?.count  || 0, amount: sMap.success?.amount  || 0 },
        pending:  { count: sMap.pending?.count  || 0, amount: sMap.pending?.amount  || 0 },
        failed:   { count: sMap.failed?.count   || 0, amount: sMap.failed?.amount   || 0 },
        refunded: { count: sMap.refunded?.count || 0, amount: sMap.refunded?.amount || 0 }
      }
    }

    const result = paginatedResponse(payments, total, queryParams.page, queryParams.limit)
    if (summary) result.summary = summary
    return result
  }

  async getPaymentById(paymentId) {
    if (!isValidObjectId(paymentId))
      throw { message: 'Invalid payment ID.', statusCode: 400 }

    const payment = await Payment.findOne({ _id: paymentId, isDeleted: false })
      .populate('userId', 'name email phone')
      .populate({
        path: 'applicationId',
        populate: [
          { path: 'collegeId',  select: 'name logo location' },
          { path: 'studentId',  populate: { path: 'userId', select: 'name email phone' } }
        ]
      })

    if (!payment) throw { message: 'Payment not found.', statusCode: 404 }
    return payment
  }

  async verifyPaymentManually(financeUserId, paymentId, verifyData) {
    if (!isValidObjectId(paymentId))
      throw { message: 'Invalid payment ID.', statusCode: 400 }

    const { status, transactionRef, notes } = verifyData
    const allowedStatuses = ['success', 'failed', 'refunded']
    if (!allowedStatuses.includes(status))
      throw { message: `Invalid status. Finance can set: ${allowedStatuses.join(', ')}`, statusCode: 400 }

    const payment = await Payment.findOne({ _id: paymentId, isDeleted: false })
    if (!payment) throw { message: 'Payment not found.', statusCode: 404 }

    const prevStatus = payment.status
    payment.status = status
    if (transactionRef) payment.paymentId = transactionRef
    if (notes) {
      payment.metadata = {
        ...(payment.metadata || {}),
        financeNotes: notes,
        verifiedBy: financeUserId
      }
    }
    await payment.save()

    // If payment marked success → update application paymentStatus
    if (status === 'success' && payment.applicationId) {
      await Application.findByIdAndUpdate(payment.applicationId, { paymentStatus: 'paid' })
    }

    if (status === 'success') {
      try {
        await this.createCommissionsForPayment(payment._id)
      } catch (e) { /* non-blocking */ }
    }

    // Notify student (non-blocking)
    try {
      const user = await User.findById(payment.userId).select('name email')
      if (user) {
        await Notification.create({
          userId: payment.userId,
          title:   `Payment ${status === 'success' ? 'Verified' : 'Status Updated'}`,
          message: `Your payment of ₹${payment.amount} has been marked as ${status}.`,
          type:    'payment',
          metadata: { paymentId, status, amount: payment.amount }
        })
      }
    } catch (e) {}

    await AuditLog.create({
      userId:    financeUserId,
      action:    AUDIT_ACTIONS.STATUS_CHANGED,
      type:      AUDIT_TYPES.PAYMENTS,
      metadata:  { paymentId, prevStatus, newStatus: status, transactionRef },
      ipAddress: 'system'
    })

    return payment
  }

  async updatePaymentStatus(financeUserId, paymentId, status) {
    return this.verifyPaymentManually(financeUserId, paymentId, { status })
  }

  async exportPayments(queryParams) {
    const data = await this.getPayments({ ...queryParams, limit: 10000, page: 1 })
    const headers = ['Payment ID', 'User', 'Amount', 'Status', 'Type', 'Gateway', 'Date']
    const rows = data.data.map(p => ({
      'Payment ID': p._id?.toString()  || 'N/A',
      'User':       p.userId?.name     || 'N/A',
      'Amount':     p.amount           || 0,
      'Status':     p.status           || 'N/A',
      'Type':       p.paymentType      || 'N/A',
      'Gateway':    p.gateway          || 'N/A',
      'Date':       p.createdAt ? new Date(p.createdAt).toISOString().substring(0, 10) : 'N/A'
    }))
    return generateCsv(rows, headers)
  }

  // ─────────────────────────────────────────────────────────────
  // SECTION 3: INVOICE MANAGEMENT
  // ─────────────────────────────────────────────────────────────

  async getInvoices(queryParams) {
    const baseQuery = { isDeleted: false }
    if (queryParams.status) baseQuery.status = queryParams.status
    if (queryParams.type)   baseQuery.type   = queryParams.type

    if (queryParams.search) {
      const matchUsers = await User.find({
        $or: [
          { name:  new RegExp(queryParams.search, 'i') },
          { email: new RegExp(queryParams.search, 'i') }
        ]
      }).select('_id')
      baseQuery.$or = [
        { userId:        { $in: matchUsers.map(u => u._id) } },
        { invoiceNumber: new RegExp(queryParams.search, 'i') }
      ]
    }

    if (queryParams.startDate || queryParams.endDate) {
      baseQuery.createdAt = {}
      if (queryParams.startDate) baseQuery.createdAt.$gte = new Date(queryParams.startDate)
      if (queryParams.endDate)   baseQuery.createdAt.$lte = new Date(queryParams.endDate)
    }

    const { filter, skip, limit, sort } = applyPaginationAndFilter(baseQuery, queryParams)

    const [invoices, total] = await Promise.all([
      Invoice.find(filter)
        .populate('userId', 'name email phone')
        .sort(sort).skip(skip).limit(limit),
      Invoice.countDocuments(filter)
    ])

    // Summary on page 1
    let summary = null
    if (!queryParams.page || parseInt(queryParams.page) === 1) {
      const stats = await Invoice.aggregate([
        { $match: { isDeleted: false } },
        { $group: { _id: '$status', count: { $sum: 1 }, amount: { $sum: '$total' } } }
      ])
      const sMap = {}
      stats.forEach(s => { sMap[s._id] = { count: s.count, amount: s.amount } })
      summary = {
        draft:        { count: sMap.draft?.count     || 0 },
        pending:      { count: sMap.pending?.count   || 0, amount: sMap.pending?.amount   || 0 },
        paid:         { count: sMap.paid?.count      || 0, amount: sMap.paid?.amount      || 0 },
        unpaid:       { count: sMap.unpaid?.count    || 0, amount: sMap.unpaid?.amount    || 0 },
        cancelled:    { count: sMap.cancelled?.count || 0 },
        totalRevenue: sMap.paid?.amount || 0
      }
    }

    const result = paginatedResponse(invoices, total, queryParams.page, queryParams.limit)
    if (summary) result.summary = summary
    return result
  }

  async getInvoiceById(invoiceId) {
    if (!isValidObjectId(invoiceId))
      throw { message: 'Invalid invoice ID.', statusCode: 400 }

    const invoice = await Invoice.findOne({ _id: invoiceId, isDeleted: false })
      .populate('userId', 'name email phone')

    if (!invoice) throw { message: 'Invoice not found.', statusCode: 404 }
    return invoice
  }

  async createInvoice(financeUserId, invoiceData) {
    const { userId, items, subtotal, taxRate = 18, dueDate, notes, type = 'invoice' } = invoiceData

    if (!isValidObjectId(userId))
      throw { message: 'Invalid user ID.', statusCode: 400 }
    if (!items || !Array.isArray(items) || items.length === 0)
      throw { message: 'Invoice items are required.', statusCode: 400 }
    if (!subtotal || subtotal <= 0)
      throw { message: 'Valid subtotal is required.', statusCode: 400 }

    for (const item of items) {
      if (!item.description)
        throw { message: 'Each item must have a description.', statusCode: 400 }
      if (item.unitPrice === undefined || item.unitPrice < 0)
        throw { message: 'Each item must have a valid unitPrice.', statusCode: 400 }
    }

    const user = await User.findById(userId)
    if (!user) throw { message: 'User not found.', statusCode: 404 }

    const tax   = Math.round(subtotal * taxRate / 100)
    const total = subtotal + tax

    const invoice = await Invoice.create({
      userId,
      type,
      items: items.map(item => ({
        description: item.description,
        quantity:    item.quantity  || 1,
        unitPrice:   item.unitPrice || 0,
        amount:      (item.quantity || 1) * (item.unitPrice || 0)
      })),
      subtotal,
      taxRate,
      tax,
      total,
      status:  'pending',
      dueDate: dueDate ? new Date(dueDate) : undefined,
      notes:   notes || ''
    })

    // Generate PDF (non-blocking)
    try {
      const pdfService = require('../../shared-services/pdf.service')
      const userDoc = await User.findById(userId).select('name email phone')
      const { url, key } = await pdfService.generateInvoicePDF({
        invoiceNumber: invoice.invoiceNumber,
        invoiceDate:   new Date(invoice.createdAt).toLocaleDateString('en-IN'),
        dueDate:       invoice.dueDate ? new Date(invoice.dueDate).toLocaleDateString('en-IN') : 'N/A',
        status:        invoice.status,
        user:          userDoc,
        items:         invoice.items,
        subtotal:      invoice.subtotal,
        taxRate:       invoice.taxRate,
        tax:           invoice.tax,
        total:         invoice.total
      })
      invoice.pdfUrl    = url
      invoice.pdfS3Key  = key
      await invoice.save()
    } catch (e) { /* PDF generation is non-blocking */ }

    // Notify user (non-blocking)
    try {
      await Notification.create({
        userId,
        title:   `Invoice Generated — ${invoice.invoiceNumber}`,
        message: `Invoice of ₹${total} has been generated. Due: ${dueDate || 'N/A'}`,
        type:    'payment',
        metadata: { invoiceId: invoice._id, invoiceNumber: invoice.invoiceNumber, total }
      })
    } catch (e) {}

    // Email invoice (non-blocking)
    try {
      const emailService = require('../../shared-services/email.service')
      const userDoc = await User.findById(userId).select('name email')
      await emailService.sendInvoiceEmail(
        userDoc.email, userDoc.name,
        invoice.invoiceNumber, total, dueDate, invoice.pdfUrl || ''
      )
    } catch (e) {}

    await AuditLog.create({
      userId:   financeUserId,
      action:   AUDIT_ACTIONS.GENERATED,
      type:     AUDIT_TYPES.PAYMENTS,
      metadata: { invoiceId: invoice._id, invoiceNumber: invoice.invoiceNumber, total }
    })

    return invoice
  }

  async updateInvoiceStatus(financeUserId, invoiceId, status) {
    if (!isValidObjectId(invoiceId))
      throw { message: 'Invalid invoice ID.', statusCode: 400 }

    const allowed = ['draft', 'pending', 'paid', 'unpaid', 'cancelled']
    if (!allowed.includes(status))
      throw { message: `Invalid status. Valid: ${allowed.join(', ')}`, statusCode: 400 }

    const invoice = await Invoice.findOneAndUpdate(
      { _id: invoiceId, isDeleted: false },
      { $set: { status, ...(status === 'paid' ? { paidAt: new Date() } : {}) } },
      { new: true }
    )
    if (!invoice) throw { message: 'Invoice not found.', statusCode: 404 }

    await AuditLog.create({
      userId:   financeUserId,
      action:   AUDIT_ACTIONS.STATUS_CHANGED,
      type:     AUDIT_TYPES.PAYMENTS,
      metadata: { invoiceId, status }
    })

    return invoice
  }

  async downloadInvoice(invoiceId) {
    if (!isValidObjectId(invoiceId))
      throw { message: 'Invalid invoice ID.', statusCode: 400 }

    const invoice = await Invoice.findOne({ _id: invoiceId, isDeleted: false })
    if (!invoice) throw { message: 'Invoice not found.', statusCode: 404 }

    if (!invoice.pdfUrl && !invoice.pdfS3Key) {
      try {
        const pdfService = require('../../shared-services/pdf.service')
        const userDoc = await User.findById(invoice.userId).select('name email phone')
        const { url, key } = await pdfService.generateInvoicePDF({
          invoiceNumber: invoice.invoiceNumber,
          invoiceDate:   new Date(invoice.createdAt).toLocaleDateString('en-IN'),
          dueDate:       invoice.dueDate ? new Date(invoice.dueDate).toLocaleDateString('en-IN') : 'N/A',
          status:        invoice.status,
          user:          userDoc,
          items:         invoice.items,
          subtotal:      invoice.subtotal,
          taxRate:       invoice.taxRate,
          tax:           invoice.tax,
          total:         invoice.total
        })
        invoice.pdfUrl   = url
        invoice.pdfS3Key = key
        await invoice.save()
      } catch (e) {
        console.error("PDF generation/upload failed in finance.service:", e)
        throw { message: 'PDF not available. Please contact support.', statusCode: 404 }
      }
    }

    if (invoice.pdfS3Key) {
      try {
        const uploadService = require('../../shared-services/upload.service')
        const signedUrl = await uploadService.getSignedDownloadUrl(invoice.pdfS3Key, 3600)
        return { downloadUrl: signedUrl, invoiceNumber: invoice.invoiceNumber, expiresIn: 3600 }
      } catch (e) {}
    }

    return { downloadUrl: invoice.pdfUrl, invoiceNumber: invoice.invoiceNumber, expiresIn: null }
  }

  async exportInvoices(queryParams) {
    const data = await this.getInvoices({ ...queryParams, limit: 10000, page: 1 })
    const headers = ['Invoice No', 'User', 'Subtotal', 'Tax', 'Total', 'Status', 'Due Date', 'Created']
    const rows = data.data.map(inv => ({
      'Invoice No': inv.invoiceNumber || 'N/A',
      'User':       inv.userId?.name  || 'N/A',
      'Subtotal':   inv.subtotal      || 0,
      'Tax':        inv.tax           || 0,
      'Total':      inv.total         || 0,
      'Status':     inv.status        || 'N/A',
      'Due Date':   inv.dueDate  ? new Date(inv.dueDate).toISOString().substring(0, 10)  : 'N/A',
      'Created':    inv.createdAt ? new Date(inv.createdAt).toISOString().substring(0, 10) : 'N/A'
    }))
    return generateCsv(rows, headers)
  }

  // ─────────────────────────────────────────────────────────────
  // SECTION 4: REFUND MANAGEMENT
  // ─────────────────────────────────────────────────────────────

  async getRefunds(queryParams) {
    const baseQuery = { type: 'refund', isDeleted: false }
    if (queryParams.status) baseQuery.status = queryParams.status

    const { filter, skip, limit, sort } = applyPaginationAndFilter(baseQuery, queryParams)

    const [refunds, total] = await Promise.all([
      Invoice.find(filter)
        .populate('userId', 'name email phone')
        .sort(sort).skip(skip).limit(limit),
      Invoice.countDocuments(filter)
    ])

    let summary = null
    if (!queryParams.page || parseInt(queryParams.page) === 1) {
      const stats = await Invoice.aggregate([
        { $match: { type: 'refund', isDeleted: false } },
        { $group: { _id: '$status', count: { $sum: 1 }, amount: { $sum: '$total' } } }
      ])
      const sMap = {}
      stats.forEach(s => { sMap[s._id] = { count: s.count, amount: s.amount } })
      summary = {
        pending:      { count: sMap.pending?.count   || 0, amount: sMap.pending?.amount   || 0 },
        paid:         { count: sMap.paid?.count      || 0, amount: sMap.paid?.amount      || 0 },
        cancelled:    { count: sMap.cancelled?.count || 0 },
        totalRefunded: sMap.paid?.amount || 0
      }
    }

    const result = paginatedResponse(refunds, total, queryParams.page, queryParams.limit)
    if (summary) result.summary = summary
    return result
  }

  async processRefund(financeUserId, paymentId, amount, reason) {
    if (!isValidObjectId(paymentId))
      throw { message: 'Invalid payment ID.', statusCode: 400 }
    if (!amount || amount <= 0)
      throw { message: 'Valid refund amount is required.', statusCode: 400 }
    if (!reason || !reason.trim())
      throw { message: 'Refund reason is required.', statusCode: 400 }

    const payment = await Payment.findOne({ _id: paymentId, isDeleted: false })
    if (!payment) throw { message: 'Payment not found.', statusCode: 404 }
    if (payment.status !== 'success')
      throw { message: 'Only successful payments can be refunded.', statusCode: 422 }
    if (amount > payment.amount)
      throw { message: `Refund amount cannot exceed payment amount (₹${payment.amount}).`, statusCode: 400 }

    const refundInvoice = await Invoice.create({
      userId: payment.userId,
      type:   'refund',
      items:  [{ description: `Refund — ${reason}`, quantity: 1, unitPrice: amount, amount }],
      subtotal: amount,
      taxRate:  0,
      tax:      0,
      total:    amount,
      status:   'pending',
      notes:    `Refund for Payment ID: ${paymentId}. Reason: ${reason}`,
      metadata: { originalPaymentId: paymentId, reason }
    })

    payment.status       = 'refunded'
    payment.refundAmount = amount
    payment.refundedAt   = new Date()
    await payment.save()

    // Create transaction record
    await Transaction.create({
      userId:         payment.userId,
      type:           'debit',
      amount:         amount,
      source:         'refund',
      referenceId:    payment._id,
      referenceModel: 'Payment',
      description:    `Refund processed: ${reason}`,
      status:         'success'
    })

    // Initiate Razorpay refund (non-blocking)
    let razorpayRefundId = null
    try {
      if (payment.razorpayPaymentId) {
        const refundResult = await paymentService.createRefund(
          payment.razorpayPaymentId,
          amount
        )
        razorpayRefundId = refundResult?.id || null
        payment.metadata = {
          ...(payment.metadata || {}),
          razorpayRefundId,
          refundedBy: financeUserId
        }
        await payment.save()
      }
    } catch (rzpErr) {
      logger.error(`[Finance] Razorpay refund failed for payment ${paymentId}: ${rzpErr.message}`)
    }

    // Notify user (non-blocking)
    try {
      await Notification.create({
        userId:  payment.userId,
        title:   'Refund Initiated',
        message: `Refund of ₹${amount} has been initiated. Expected: 5-7 business days.`,
        type:    'payment',
        metadata: { refundId: refundInvoice._id, amount, paymentId }
      })
    } catch (e) {}

    await AuditLog.create({
      userId:   financeUserId,
      action:   AUDIT_ACTIONS.CREATED,
      type:     AUDIT_TYPES.PAYMENTS,
      metadata: { type: 'refund', paymentId, amount, reason, refundInvoiceId: refundInvoice._id }
    })

    return { refundInvoice, message: `Refund of ₹${amount} initiated successfully.` }
  }

  async updateRefundStatus(financeUserId, refundId, status) {
    if (!isValidObjectId(refundId))
      throw { message: 'Invalid refund ID.', statusCode: 400 }

    const allowed = ['pending', 'paid', 'cancelled']
    if (!allowed.includes(status))
      throw { message: `Invalid status. Valid: ${allowed.join(', ')}`, statusCode: 400 }

    const refund = await Invoice.findOne({ _id: refundId, type: 'refund', isDeleted: false })
    if (!refund) throw { message: 'Refund not found.', statusCode: 404 }

    refund.status = status
    if (status === 'paid') refund.paidAt = new Date()
    await refund.save()

    await AuditLog.create({
      userId:   financeUserId,
      action:   AUDIT_ACTIONS.STATUS_CHANGED,
      type:     AUDIT_TYPES.PAYMENTS,
      metadata: { type: 'refund_status_update', refundId, status }
    })

    return refund
  }

  // ─────────────────────────────────────────────────────────────
  // SECTION 5: COMMISSION MANAGEMENT
  // ─────────────────────────────────────────────────────────────

  async getCommissions(queryParams) {
    const baseQuery = { isDeleted: false }
    if (queryParams.status)  baseQuery.status  = queryParams.status
    if (queryParams.agentId) baseQuery.agentId = queryParams.agentId

    if (queryParams.startDate || queryParams.endDate) {
      baseQuery.createdAt = {}
      if (queryParams.startDate) baseQuery.createdAt.$gte = new Date(queryParams.startDate)
      if (queryParams.endDate)   baseQuery.createdAt.$lte = new Date(queryParams.endDate)
    }

    const { filter, skip, limit, sort } = applyPaginationAndFilter(baseQuery, queryParams)

    const [commissions, total] = await Promise.all([
      Commission.find(filter)
        .populate('agentId', 'name email phone')
        .populate('studentId', 'userId')
        .populate({
          path: 'applicationId',
          select: 'course status',
          populate: { path: 'collegeId', select: 'name' }
        })
        .populate('commissionRuleId', 'name type value')
        .sort(sort).skip(skip).limit(limit),
      Commission.countDocuments(filter)
    ])

    // Enrich with student name
    const enriched = await Promise.all(commissions.map(async (comm) => {
      const obj = comm.toObject()
      if (obj.studentId?.userId) {
        const u = await User.findById(obj.studentId.userId).select('name')
        obj.studentName = u?.name || 'Unknown'
      }
      return obj
    }))

    // Summary on page 1
    let summary = null
    if (!queryParams.page || parseInt(queryParams.page) === 1) {
      const stats = await Commission.aggregate([
        { $match: { isDeleted: false } },
        { $group: { _id: '$status', count: { $sum: 1 }, amount: { $sum: '$amount' } } }
      ])
      const sMap = {}
      stats.forEach(s => { sMap[s._id] = { count: s.count, amount: s.amount } })
      summary = {
        pending:        { count: sMap.pending?.count  || 0, amount: sMap.pending?.amount  || 0 },
        approved:       { count: sMap.approved?.count || 0, amount: sMap.approved?.amount || 0 },
        paid:           { count: sMap.paid?.count     || 0, amount: sMap.paid?.amount     || 0 },
        rejected:       { count: sMap.rejected?.count || 0, amount: sMap.rejected?.amount || 0 },
        totalToDisburse: sMap.approved?.amount || 0
      }
    }

    const result = paginatedResponse(enriched, total, queryParams.page, queryParams.limit)
    if (summary) result.summary = summary
    return result
  }

  async approveCommission(financeUserId, commissionId) {
    if (!isValidObjectId(commissionId))
      throw { message: 'Invalid commission ID.', statusCode: 400 }

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const commission = await Commission.findOne({ _id: commissionId, isDeleted: false }).session(session)
      if (!commission) throw { message: 'Commission not found.', statusCode: 404 }
      if (commission.status !== 'pending')
        throw { message: `Cannot approve commission with status: ${commission.status}`, statusCode: 422 }

      commission.status     = 'approved'
      commission.approvedBy = financeUserId
      commission.approvedAt = new Date()
      await commission.save({ session })

      let wallet = await Wallet.findOne({ userId: commission.agentId }).session(session)
      if (!wallet) {
        wallet = new Wallet({
          userId: commission.agentId, balance: 0, totalEarned: 0, totalWithdrawn: 0
        })
        await wallet.save({ session })
      }

      const prevBalance = wallet.balance
      const newBalance = prevBalance + commission.amount

      await Wallet.updateOne(
        { userId: commission.agentId },
        { $inc: { balance: commission.amount, totalEarned: commission.amount } },
        { session }
      )

      await Transaction.create([{
        userId:         commission.agentId,
        type:           'credit',
        amount:         commission.amount,
        balanceAfter:   newBalance,
        source:         'commission',
        referenceId:    commission._id,
        referenceModel: 'Commission',
        description:    'Commission approved for application',
        status:         'success'
      }], { session })

      await session.commitTransaction();
      session.endSession();

      const updatedWallet = await Wallet.findOne({ userId: commission.agentId })

      // Notify agent (non-blocking)
      try {
        await Notification.create({
          userId:  commission.agentId,
          title:   'Commission Approved!',
          message: `₹${commission.amount} commission has been approved and added to your wallet.`,
          type:    'commission',
          metadata: { commissionId, amount: commission.amount }
        })
        if (global.io) {
          global.io.to('user:' + commission.agentId.toString()).emit('commission_earned', {
            amount: commission.amount, commissionId
          })
        }
      } catch (e) {}

      await AuditLog.create({
        userId:   financeUserId,
        action:   AUDIT_ACTIONS.APPROVED,
        type:     AUDIT_TYPES.COMMISSIONS,
        metadata: { commissionId, agentId: commission.agentId, amount: commission.amount }
      })

      return {
        commission,
        walletUpdated: true,
        newBalance: updatedWallet ? updatedWallet.balance : newBalance,
        message: `Commission of ₹${commission.amount} approved. Agent wallet updated.`
      }
    } catch (error) {
      await session.abortTransaction();
      session.endSession();
      throw error;
    }
  }

  async rejectCommission(financeUserId, commissionId, reason) {
    if (!isValidObjectId(commissionId))
      throw { message: 'Invalid commission ID.', statusCode: 400 }
    if (!reason || !reason.trim())
      throw { message: 'Rejection reason is required.', statusCode: 400 }

    const commission = await Commission.findOne({ _id: commissionId, isDeleted: false })
    if (!commission) throw { message: 'Commission not found.', statusCode: 404 }
    if (commission.status !== 'pending')
      throw { message: `Cannot reject commission with status: ${commission.status}`, statusCode: 422 }

    commission.status          = 'rejected'
    commission.rejectionReason = reason.trim()
    await commission.save()

    // Notify agent (non-blocking)
    try {
      await Notification.create({
        userId:  commission.agentId,
        title:   'Commission Rejected',
        message: `Commission of ₹${commission.amount} was rejected. Reason: ${reason}`,
        type:    'commission',
        metadata: { commissionId, amount: commission.amount, reason }
      })
    } catch (e) {}

    await AuditLog.create({
      userId:   financeUserId,
      action:   AUDIT_ACTIONS.REJECTED,
      type:     AUDIT_TYPES.COMMISSIONS,
      metadata: { commissionId, reason }
    })

    return { commission, message: 'Commission rejected.' }
  }

  // ─────────────────────────────────────────────────────────────
  // SECTION 5.5: AUTO-CREATE COMMISSIONS ON PAYMENT SUCCESS
  // ─────────────────────────────────────────────────────────────

  async createCommissionsForPayment(paymentId) {
    if (!isValidObjectId(paymentId))
      throw { message: 'Invalid payment ID.', statusCode: 400 }

    const payment = await Payment.findOne({ _id: paymentId, isDeleted: false })
    if (!payment) throw { message: 'Payment not found.', statusCode: 404 }
    if (payment.status !== 'success')
      throw { message: 'Commissions can only be created for successful payments.', statusCode: 422 }

    const existingCommission = await Commission.findOne({ paymentId: payment._id })
    if (existingCommission) {
      return { message: 'Commissions already created for this payment.', alreadyExists: true }
    }

    const activeRules = await CommissionRule.find({ isDeleted: false, isActive: true })
    if (!activeRules.length) {
      return { message: 'No active commission rules found.', created: 0 }
    }

    const settings = await CommissionSettings.findOne({ key: 'commission' })
    const defaultPercentage = settings?.defaultPercentage ?? 10

    let applications = []
    if (payment.applicationId) {
      const app = await Application.findById(payment.applicationId)
        .populate('studentId')
        .populate('collegeId')
      if (app) applications.push(app)
    } else if (payment.metadata && payment.metadata.applicationIds) {
      const apps = await Application.find({ _id: { $in: payment.metadata.applicationIds } })
        .populate('studentId')
        .populate('collegeId')
      applications = apps
    }

    if (applications.length === 0) {
      return { message: 'No applications linked to this payment yet.', created: 0 }
    }

    const createdCommissions = []

    for (const app of applications) {
      const agentUserId = app.referredBy
      if (!agentUserId) continue

      const agentUser = await User.findById(agentUserId).select('role')
      if (!agentUser || agentUser.role !== ROLES.AGENT) continue

      const matchedRule = activeRules.find(rule => {
        if (rule.collegeId && rule.collegeId.toString() === app.collegeId._id.toString()) {
          return true
        }
        if (rule.applicableTo === 'all') {
          return true
        }
        return false
      })

      const rule = matchedRule || activeRules[0]
      const baseFee = app.applicationFee || payment.amount

      let commissionAmount = baseFee
      if (rule.type === 'percentage') {
        commissionAmount = Math.round(baseFee * rule.value / 100)
      }
      if (rule.maxCommissionCap && commissionAmount > rule.maxCommissionCap) {
        commissionAmount = rule.maxCommissionCap
      }
      if (rule.minApplicationFee && baseFee < rule.minApplicationFee) {
        continue
      }

      // Check if commission for this specific application already exists to be safe
      const duplicateComm = await Commission.findOne({ applicationId: app._id })
      if (duplicateComm) continue

      const commission = await Commission.create({
        agentId: agentUserId,
        studentId: app.studentId?._id || null,
        applicationId: app._id,
        paymentId: payment._id,
        commissionRuleId: rule._id,
        amount: commissionAmount,
        percentage: rule.type === 'percentage' ? rule.value : null,
        status: 'pending'
      })

      createdCommissions.push(commission)
    }

    if (createdCommissions.length > 0) {
      await AuditLog.create({
        userId:   payment.userId,
        action:   AUDIT_ACTIONS.CREATED,
        type:     AUDIT_TYPES.COMMISSIONS,
        metadata: {
          type: 'auto_commission_created',
          paymentId: payment._id,
          count: createdCommissions.length,
          commissionIds: createdCommissions.map(c => c._id)
        },
        ipAddress: 'system'
      })
    }

    if (createdCommissions.length > 0) {
      try {
        const financeUsers = await User.find({
          role: { $in: [ROLES.FINANCE, ROLES.SUPER_ADMIN, ROLES.ADMIN] },
          isActive: true,
          isDeleted: false
        }).select('_id').limit(5)

        const notifPromises = financeUsers.map(fu =>
          Notification.create({
            userId:  fu._id,
            title:   'New Commission(s) Created',
            message: `${createdCommissions.length} commission(s) of ₹${createdCommissions.reduce((sum, c) => sum + c.amount, 0)} created from a payment.`,
            type:    'commission',
            metadata: {
              type: 'auto_commission',
              paymentId: payment._id,
              commissionIds: createdCommissions.map(c => c._id)
            }
          })
        )
        await Promise.all(notifPromises)
      } catch (e) { /* non-blocking */ }
    }

    return {
      message: `${createdCommissions.length} commission(s) created successfully.`,
      created: createdCommissions.length,
      commissions: createdCommissions
    }
  }

  // ─────────────────────────────────────────────────────────────
  // SECTION 6: PAYOUT / WITHDRAWAL MANAGEMENT
  // ─────────────────────────────────────────────────────────────

  async getPayoutRequests(queryParams) {
    const baseQuery = { isDeleted: false }
    if (queryParams.status) baseQuery.status = queryParams.status

    if (queryParams.startDate || queryParams.endDate) {
      baseQuery.createdAt = {}
      if (queryParams.startDate) baseQuery.createdAt.$gte = new Date(queryParams.startDate)
      if (queryParams.endDate)   baseQuery.createdAt.$lte = new Date(queryParams.endDate)
    }

    const { filter, skip, limit, sort } = applyPaginationAndFilter(baseQuery, queryParams)

    const [payouts, total] = await Promise.all([
      Withdrawal.find(filter)
        .populate('userId',      'name email phone')
        .populate('processedBy', 'name email')
        .sort(sort).skip(skip).limit(limit),
      Withdrawal.countDocuments(filter)
    ])

    let summary = null
    if (!queryParams.page || parseInt(queryParams.page) === 1) {
      const stats = await Withdrawal.aggregate([
        { $match: { isDeleted: false } },
        { $group: { _id: '$status', count: { $sum: 1 }, amount: { $sum: '$amount' } } }
      ])
      const sMap = {}
      stats.forEach(s => { sMap[s._id] = { count: s.count, amount: s.amount } })
      summary = {
        pending:   { count: sMap.pending?.count   || 0, amount: sMap.pending?.amount   || 0 },
        approved:  { count: sMap.approved?.count  || 0, amount: sMap.approved?.amount  || 0 },
        processed: { count: sMap.processed?.count || 0, amount: sMap.processed?.amount || 0 },
        rejected:  { count: sMap.rejected?.count  || 0, amount: sMap.rejected?.amount  || 0 },
        totalPaid: sMap.processed?.amount || 0
      }
    }

    const result = paginatedResponse(payouts, total, queryParams.page, queryParams.limit)
    if (summary) result.summary = summary
    return result
  }

  async approvePayoutRequest(financeUserId, withdrawalId) {
    if (!isValidObjectId(withdrawalId))
      throw { message: 'Invalid withdrawal ID.', statusCode: 400 }

    const withdrawal = await Withdrawal.findOne({
      _id: withdrawalId, status: 'pending', isDeleted: false
    })
    if (!withdrawal) throw { message: 'Pending payout request not found.', statusCode: 404 }

    withdrawal.status      = 'approved'
    withdrawal.processedBy = financeUserId
    await withdrawal.save()

    // Notify agent (non-blocking)
    try {
      await Notification.create({
        userId:  withdrawal.userId,
        title:   'Payout Approved',
        message: `Your payout request of ₹${withdrawal.amount} has been approved. Processing within 2-3 business days.`,
        type:    'payment',
        metadata: { withdrawalId, amount: withdrawal.amount }
      })
    } catch (e) {}

    await AuditLog.create({
      userId:   financeUserId,
      action:   AUDIT_ACTIONS.APPROVED,
      type:     AUDIT_TYPES.PAYMENTS,
      metadata: { withdrawalId, agentId: withdrawal.userId, amount: withdrawal.amount }
    })

    return { withdrawal, message: 'Payout request approved.' }
  }

  async rejectPayoutRequest(financeUserId, withdrawalId, reason) {
    if (!isValidObjectId(withdrawalId))
      throw { message: 'Invalid withdrawal ID.', statusCode: 400 }
    if (!reason || !reason.trim())
      throw { message: 'Rejection reason is required.', statusCode: 400 }

    const withdrawal = await Withdrawal.findOne({
      _id: withdrawalId,
      status: { $in: ['pending', 'approved'] },
      isDeleted: false
    })
    if (!withdrawal) throw { message: 'Active payout request not found.', statusCode: 404 }

    withdrawal.status          = 'rejected'
    withdrawal.rejectionReason = reason.trim()
    withdrawal.processedBy     = financeUserId
    await withdrawal.save()

    // Notify agent (non-blocking)
    try {
      await Notification.create({
        userId:  withdrawal.userId,
        title:   'Payout Rejected',
        message: `Your payout request of ₹${withdrawal.amount} was rejected. Reason: ${reason}`,
        type:    'payment',
        metadata: { withdrawalId, amount: withdrawal.amount, reason }
      })
    } catch (e) {}

    await AuditLog.create({
      userId:   financeUserId,
      action:   AUDIT_ACTIONS.REJECTED,
      type:     AUDIT_TYPES.PAYMENTS,
      metadata: { withdrawalId, reason }
    })

    return { withdrawal, message: 'Payout request rejected.' }
  }

  async processPayoutPayment(financeUserId, withdrawalId, transactionRef) {
    if (!isValidObjectId(withdrawalId))
      throw { message: 'Invalid withdrawal ID.', statusCode: 400 }
    if (!transactionRef || !transactionRef.trim())
      throw { message: 'Transaction reference is required.', statusCode: 400 }

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const withdrawal = await Withdrawal.findOne({
        _id: withdrawalId, status: 'approved', isDeleted: false
      }).session(session)
      if (!withdrawal)
        throw { message: 'Approved payout not found. Can only process approved payouts.', statusCode: 404 }

      // Verify wallet balance before deducting
      const wallet = await Wallet.findOne({ userId: withdrawal.userId }).session(session)
      if (!wallet || wallet.balance < withdrawal.amount) {
        throw {
          message: `Insufficient wallet balance. Balance: ₹${wallet?.balance || 0}, Requested: ₹${withdrawal.amount}`,
          statusCode: 400
        }
      }

      const prevBalance = wallet.balance
      const newBalance = prevBalance - withdrawal.amount

      // Deduct from wallet atomically
      await Wallet.updateOne(
        { userId: withdrawal.userId },
        { $inc: { balance: -withdrawal.amount, totalWithdrawn: withdrawal.amount } },
        { session }
      )

      // Update withdrawal
      withdrawal.status         = 'processed'
      withdrawal.processedAt    = new Date()
      withdrawal.processedBy    = financeUserId
      withdrawal.transactionRef = transactionRef.trim()
      await withdrawal.save({ session })

      // Create transaction record
      await Transaction.create([{
        userId:         withdrawal.userId,
        type:           'debit',
        amount:         withdrawal.amount,
        balanceAfter:   newBalance,
        source:         'withdrawal',
        referenceId:    withdrawal._id,
        referenceModel: 'Withdrawal',
        description:    `Payout processed. Ref: ${transactionRef}`,
        status:         'success'
      }], { session })

      await session.commitTransaction();
      session.endSession();

      const updatedWallet = await Wallet.findOne({ userId: withdrawal.userId })

      // Notify agent (non-blocking)
      try {
        await Notification.create({
          userId:  withdrawal.userId,
          title:   'Payout Processed!',
          message: `₹${withdrawal.amount} has been transferred to your bank account. Ref: ${transactionRef}`,
          type:    'payment',
          metadata: { withdrawalId, amount: withdrawal.amount, transactionRef }
        })
        if (global.io) {
          global.io.to('user:' + withdrawal.userId.toString()).emit('payout_approved', {
            amount: withdrawal.amount, transactionRef
          })
        }
      } catch (e) {}

      // Send WhatsApp (non-blocking)
      try {
        const waService = require('../../shared-services/whatsapp.service')
        const agent = await User.findById(withdrawal.userId).select('name phone')
        if (agent?.phone) {
          await waService.sendPayoutAlert(agent.phone, agent.name, withdrawal.amount, transactionRef)
        }
      } catch (e) {}

      await AuditLog.create({
        userId:   financeUserId,
        action:   AUDIT_ACTIONS.STATUS_CHANGED,
        type:     AUDIT_TYPES.PAYMENTS,
        metadata: {
          type: 'payout_processed',
          withdrawalId,
          agentId: withdrawal.userId,
          amount: withdrawal.amount,
          transactionRef,
          newBalance: updatedWallet ? updatedWallet.balance : newBalance
        }
      })

      return {
        withdrawal,
        walletDeducted: true,
        newBalance: updatedWallet ? updatedWallet.balance : newBalance,
        message: `Payout of ₹${withdrawal.amount} processed. Agent wallet updated.`
      }
    } catch (error) {
      await session.abortTransaction();
      session.endSession();
      throw error;
    }
  }

  // ─────────────────────────────────────────────────────────────
  // SECTION 7: GST REPORTS
  // ─────────────────────────────────────────────────────────────

  async getGSTReports(queryParams) {
    const baseQuery = {
      isDeleted: false,
      type:   { $in: ['invoice', 'credit_note'] },
      status: { $nin: ['draft', 'cancelled'] }
    }

    if (queryParams.startDate || queryParams.endDate) {
      baseQuery.createdAt = {}
      if (queryParams.startDate) baseQuery.createdAt.$gte = new Date(queryParams.startDate)
      if (queryParams.endDate)   baseQuery.createdAt.$lte = new Date(queryParams.endDate)
    }

    const { filter, skip, limit, sort } = applyPaginationAndFilter(baseQuery, queryParams)

    const [invoices, total] = await Promise.all([
      Invoice.find(filter)
        .populate('userId', 'name email')
        .sort(sort).skip(skip).limit(limit),
      Invoice.countDocuments(filter)
    ])

    const gstRecords = invoices.map(inv => {
      const taxableAmount = inv.subtotal || 0
      const gstAmount     = inv.tax      || 0
      const cgst = Math.round(gstAmount / 2)
      const sgst = Math.round(gstAmount / 2)
      const igst = 0
      return {
        invoiceNumber: inv.invoiceNumber,
        invoiceId:     inv._id,
        user: inv.userId ? { name: inv.userId.name, email: inv.userId.email } : {},
        taxableAmount,
        gstRate:    inv.taxRate || 18,
        cgst, sgst, igst,
        totalGST:   gstAmount,
        totalAmount: inv.total || 0,
        status:      inv.status,
        invoiceDate: inv.createdAt,
        dueDate:     inv.dueDate || null
      }
    })

    const gstSummary = await Invoice.aggregate([
      { $match: { ...baseQuery } },
      { $group: {
        _id:               null,
        totalTaxableValue: { $sum: '$subtotal' },
        totalGSTCollected: { $sum: '$tax' },
        totalInvoiceValue: { $sum: '$total' },
        totalInvoices:     { $sum: 1 }
      }}
    ])

    const result = paginatedResponse(gstRecords, total, queryParams.page, queryParams.limit)
    result.gstSummary = gstSummary[0] || {
      totalTaxableValue: 0, totalGSTCollected: 0,
      totalInvoiceValue: 0, totalInvoices: 0
    }
    return result
  }

  async exportGSTReports(queryParams) {
    const data = await this.getGSTReports({ ...queryParams, limit: 10000, page: 1 })
    const headers = [
      'Invoice No', 'User', 'Taxable Amount', 'GST Rate%',
      'CGST', 'SGST', 'IGST', 'Total GST', 'Total Amount', 'Status', 'Invoice Date'
    ]
    const rows = data.data.map(r => ({
      'Invoice No':     r.invoiceNumber || 'N/A',
      'User':           r.user?.name    || 'N/A',
      'Taxable Amount': r.taxableAmount || 0,
      'GST Rate%':      r.gstRate       || 18,
      'CGST':           r.cgst          || 0,
      'SGST':           r.sgst          || 0,
      'IGST':           r.igst          || 0,
      'Total GST':      r.totalGST      || 0,
      'Total Amount':   r.totalAmount   || 0,
      'Status':         r.status        || 'N/A',
      'Invoice Date':   r.invoiceDate ? new Date(r.invoiceDate).toISOString().substring(0, 10) : 'N/A'
    }))
    return generateCsv(rows, headers)
  }

  // ─────────────────────────────────────────────────────────────
  // SECTION 8: TRANSACTION HISTORY
  // ─────────────────────────────────────────────────────────────

  async getTransactions(queryParams) {
    const baseQuery = { isDeleted: false }
    if (queryParams.type)   baseQuery.type   = queryParams.type
    if (queryParams.source) baseQuery.source = queryParams.source
    if (queryParams.status) baseQuery.status = queryParams.status

    if (queryParams.userId) {
      if (!isValidObjectId(queryParams.userId))
        throw { message: 'Invalid user ID.', statusCode: 400 }
      baseQuery.userId = queryParams.userId
    }

    if (queryParams.search) {
      const matchUsers = await User.find({
        $or: [
          { name:  new RegExp(queryParams.search, 'i') },
          { email: new RegExp(queryParams.search, 'i') }
        ]
      }).select('_id')
      baseQuery.userId = { $in: matchUsers.map(u => u._id) }
    }

    if (queryParams.startDate || queryParams.endDate) {
      baseQuery.createdAt = {}
      if (queryParams.startDate) baseQuery.createdAt.$gte = new Date(queryParams.startDate)
      if (queryParams.endDate)   baseQuery.createdAt.$lte = new Date(queryParams.endDate)
    }

    const { filter, skip, limit, sort } = applyPaginationAndFilter(baseQuery, queryParams)

    const [transactions, total] = await Promise.all([
      Transaction.find(filter)
        .populate('userId', 'name email phone role')
        .sort(sort).skip(skip).limit(limit),
      Transaction.countDocuments(filter)
    ])

    let summary = null
    if (!queryParams.page || parseInt(queryParams.page) === 1) {
      const stats = await Transaction.aggregate([
        { $match: { isDeleted: false, status: 'success' } },
        { $group: { _id: '$type', count: { $sum: 1 }, amount: { $sum: '$amount' } } }
      ])
      const sMap = {}
      stats.forEach(s => { sMap[s._id] = { count: s.count, amount: s.amount } })
      summary = {
        totalCredits: { count: sMap.credit?.count || 0, amount: sMap.credit?.amount || 0 },
        totalDebits:  { count: sMap.debit?.count  || 0, amount: sMap.debit?.amount  || 0 },
        netFlow:      (sMap.credit?.amount || 0) - (sMap.debit?.amount || 0)
      }
    }

    const result = paginatedResponse(transactions, total, queryParams.page, queryParams.limit)
    if (summary) result.summary = summary
    return result
  }

  async exportTransactions(queryParams) {
    const data = await this.getTransactions({ ...queryParams, limit: 10000, page: 1 })
    const headers = [
      'Transaction ID', 'User', 'Type', 'Amount', 'Balance After',
      'Source', 'Description', 'Status', 'Date'
    ]
    const rows = data.data.map(t => ({
      'Transaction ID': t._id?.toString()  || 'N/A',
      'User':           t.userId?.name     || 'N/A',
      'Type':           t.type             || 'N/A',
      'Amount':         t.amount           || 0,
      'Balance After':  t.balanceAfter     || 0,
      'Source':         t.source           || 'N/A',
      'Description':    t.description      || 'N/A',
      'Status':         t.status           || 'N/A',
      'Date':           t.createdAt ? new Date(t.createdAt).toISOString().substring(0, 10) : 'N/A'
    }))
    return generateCsv(rows, headers)
  }

  // ─────────────────────────────────────────────────────────────
  // SECTION 9: REVENUE REPORTS
  // ─────────────────────────────────────────────────────────────

  async getRevenueReport(queryParams) {
    const now       = new Date()
    const startDate = queryParams.startDate ? new Date(queryParams.startDate) : new Date(now.getFullYear(), 0, 1)
    const endDate   = queryParams.endDate   ? new Date(queryParams.endDate)   : now
    const dateFilter = { createdAt: { $gte: startDate, $lte: endDate } }

    const [
      totalRevenue, paymentsByType,
      totalCommissionsPaid, totalPayoutsPaid,
      monthlyRevenue
    ] = await Promise.all([
      Payment.aggregate([
        { $match: { status: 'success', isDeleted: false, ...dateFilter } },
        { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } }
      ]),
      Payment.aggregate([
        { $match: { status: 'success', isDeleted: false, ...dateFilter } },
        { $group: { _id: '$paymentType', amount: { $sum: '$amount' }, count: { $sum: 1 } } }
      ]),
      Commission.aggregate([
        { $match: { status: 'paid', isDeleted: false, ...dateFilter } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      Withdrawal.aggregate([
        { $match: { status: 'processed', isDeleted: false, ...dateFilter } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      Payment.aggregate([
        { $match: { status: 'success', isDeleted: false, ...dateFilter } },
        { $group: {
          _id:     { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          revenue: { $sum: '$amount' },
          count:   { $sum: 1 }
        }},
        { $sort: { _id: 1 } }
      ])
    ])

    const grossRevenue     = totalRevenue[0]?.total   || 0
    const commissionExpense = totalCommissionsPaid[0]?.total || 0
    const payoutExpense    = totalPayoutsPaid[0]?.total || 0
    const netRevenue       = grossRevenue - commissionExpense - payoutExpense

    const paymentTypeMap = {}
    paymentsByType.forEach(p => { paymentTypeMap[p._id] = { amount: p.amount, count: p.count } })

    return {
      period: { startDate, endDate },
      revenue: {
        gross:             grossRevenue,
        commissionExpense: commissionExpense,
        payoutExpense:     payoutExpense,
        net:               netRevenue,
        totalTransactions: totalRevenue[0]?.count || 0,
        averageTransaction: totalRevenue[0]?.count
          ? Math.round(grossRevenue / totalRevenue[0].count) : 0
      },
      byPaymentType: {
        applicationFee:  paymentTypeMap['application_fee']  || { amount: 0, count: 0 },
        admissionFee:    paymentTypeMap['admission_fee']    || { amount: 0, count: 0 },
        counselingFee:   paymentTypeMap['counseling_fee']   || { amount: 0, count: 0 },
        listingFee:      paymentTypeMap['listing_fee']      || { amount: 0, count: 0 }
      },
      monthlyTrend: monthlyRevenue
    }
  }

  async exportRevenueReport(queryParams) {
    const report  = await this.getRevenueReport(queryParams)
    const headers = ['Period', 'Gross Revenue', 'Commission Expense', 'Payout Expense', 'Net Revenue', 'Total Transactions']
    const rows = [{
      'Period':               `${new Date(report.period.startDate).toISOString().substring(0, 10)} to ${new Date(report.period.endDate).toISOString().substring(0, 10)}`,
      'Gross Revenue':        report.revenue.gross,
      'Commission Expense':   report.revenue.commissionExpense,
      'Payout Expense':       report.revenue.payoutExpense,
      'Net Revenue':          report.revenue.net,
      'Total Transactions':   report.revenue.totalTransactions
    }]
    return generateCsv(rows, headers)
  }

  // ─────────────────────────────────────────────────────────────
  // SECTION 10: WALLET OVERVIEW (admin view)
  // ─────────────────────────────────────────────────────────────

  async getAllWallets(queryParams) {
    const baseQuery = {}

    if (queryParams.search) {
      const matchUsers = await User.find({
        role: ROLES.AGENT,
        isDeleted: false,
        $or: [
          { name:  new RegExp(queryParams.search, 'i') },
          { email: new RegExp(queryParams.search, 'i') }
        ]
      }).select('_id')
      baseQuery.userId = { $in: matchUsers.map(u => u._id) }
    } else {
      const activeAgents = await User.find({ role: ROLES.AGENT, isDeleted: false }).select('_id')
      baseQuery.userId = { $in: activeAgents.map(u => u._id) }
    }

    const { filter, skip, limit, sort } = applyPaginationAndFilter(baseQuery, queryParams)

    const [wallets, total] = await Promise.all([
      Wallet.find(filter)
        .populate('userId', 'name email phone role isActive')
        .sort(sort).skip(skip).limit(limit),
      Wallet.countDocuments(filter)
    ])

    const walletTotals = await Wallet.aggregate([
      { $group: {
        _id:            null,
        totalBalance:   { $sum: '$balance' },
        totalEarned:    { $sum: '$totalEarned' },
        totalWithdrawn: { $sum: '$totalWithdrawn' }
      }}
    ])

    const result = paginatedResponse(wallets, total, queryParams.page, queryParams.limit)
    result.totals = walletTotals[0] || { totalBalance: 0, totalEarned: 0, totalWithdrawn: 0 }
    return result
  }

  async getWalletByUserId(userId) {
    if (!isValidObjectId(userId))
      throw { message: 'Invalid user ID.', statusCode: 400 }

    const wallet = await Wallet.findOne({ userId })
      .populate('userId', 'name email phone role')
    if (!wallet) throw { message: 'Wallet not found for this user.', statusCode: 404 }

    const recentTransactions = await Transaction.find({ userId, isDeleted: false })
      .sort({ createdAt: -1 })
      .limit(10)

    return { wallet, recentTransactions }
  }

  // ─────────────────────────────────────────────────────────────
  // SECTION 11: COMMISSION RULES (read-only for finance)
  // ─────────────────────────────────────────────────────────────

  async getCommissionRules() {
    const rules    = await CommissionRule.find({ isDeleted: false }).sort({ createdAt: -1 })
    const settings = await CommissionSettings.findOne({ key: 'commission' })
    return {
      rules,
      settings: settings || {
        defaultPercentage: 10,
        minPayoutAmount:   500,
        maxPayoutAmount:   100000,
        payoutFrequency:   'monthly',
        tdsEnabled:        true,
        tdsPercentage:     10
      }
    }
  }

  // ─────────────────────────────────────────────────────────────
  // SECTION 12: NOTIFICATIONS
  // ─────────────────────────────────────────────────────────────

  async getMyNotifications(financeUserId, queryParams) {
    const baseQuery = { userId: financeUserId, isDeleted: false }
    if (queryParams.status === 'unread') baseQuery.isRead = false
    if (queryParams.status === 'read')   baseQuery.isRead = true
    if (queryParams.type) baseQuery.type = queryParams.type

    const { filter, skip, limit } = applyPaginationAndFilter(baseQuery, queryParams)

    const [notifications, total] = await Promise.all([
      Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Notification.countDocuments(filter)
    ])

    const unreadCount = await Notification.countDocuments({
      userId: financeUserId, isRead: false, isDeleted: false
    })

    const result = paginatedResponse(notifications, total, queryParams.page, queryParams.limit)
    result.unreadCount = unreadCount
    return result
  }

  async markNotificationRead(financeUserId, notificationId) {
    if (!isValidObjectId(notificationId))
      throw { message: 'Invalid notification ID.', statusCode: 400 }

    const notification = await Notification.findOneAndUpdate(
      { _id: notificationId, userId: financeUserId },
      { isRead: true, readAt: new Date() },
      { new: true }
    )
    if (!notification) throw { message: 'Notification not found.', statusCode: 404 }
    return notification
  }

  async markAllNotificationsRead(financeUserId) {
    await Notification.updateMany(
      { userId: financeUserId, isRead: false, isDeleted: false },
      { isRead: true, readAt: new Date() }
    )
    return { message: 'All notifications marked as read.' }
  }
}

module.exports = new FinanceService()
