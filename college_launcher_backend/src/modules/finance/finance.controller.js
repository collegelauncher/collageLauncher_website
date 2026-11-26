const financeService = require('./finance.service')
const { sendSuccess, sendError } = require('../../common/utils/response')
const { asyncHandler } = require('../../common/utils/helpers')

// ── DASHBOARD ──────────────────────────────────────────────────────────────
const getDashboard = asyncHandler(async (req, res) => {
  const result = await financeService.getDashboard(req.user._id)
  return sendSuccess(res, result, 'Finance dashboard loaded.')
})

// ── PAYMENTS ───────────────────────────────────────────────────────────────
const getPayments = asyncHandler(async (req, res) => {
  const result = await financeService.getPayments(req.query)
  return sendSuccess(res, result, 'Payments fetched.')
})

const exportPayments = asyncHandler(async (req, res) => {
  const csv = await financeService.exportPayments(req.query)
  res.setHeader('Content-Type', 'text/csv')
  res.setHeader('Content-Disposition', 'attachment; filename=payments.csv')
  return res.send(csv)
})

const getPaymentById = asyncHandler(async (req, res) => {
  const result = await financeService.getPaymentById(req.params.id)
  return sendSuccess(res, result, 'Payment fetched.')
})

const verifyPayment = asyncHandler(async (req, res) => {
  const result = await financeService.verifyPaymentManually(req.user._id, req.params.id, req.body)
  return sendSuccess(res, result, 'Payment verified.')
})

const updatePaymentStatus = asyncHandler(async (req, res) => {
  const { status } = req.body
  if (!status) return sendError(res, 'Status is required.', 400)
  const result = await financeService.updatePaymentStatus(req.user._id, req.params.id, status)
  return sendSuccess(res, result, 'Payment status updated.')
})

// ── INVOICES ───────────────────────────────────────────────────────────────
const getInvoices = asyncHandler(async (req, res) => {
  const result = await financeService.getInvoices(req.query)
  return sendSuccess(res, result, 'Invoices fetched.')
})

const createInvoice = asyncHandler(async (req, res) => {
  const result = await financeService.createInvoice(req.user._id, req.body)
  return sendSuccess(res, result, 'Invoice created.', 201)
})

const exportInvoices = asyncHandler(async (req, res) => {
  const csv = await financeService.exportInvoices(req.query)
  res.setHeader('Content-Type', 'text/csv')
  res.setHeader('Content-Disposition', 'attachment; filename=invoices.csv')
  return res.send(csv)
})

const getInvoiceById = asyncHandler(async (req, res) => {
  const result = await financeService.getInvoiceById(req.params.id)
  return sendSuccess(res, result, 'Invoice fetched.')
})

const updateInvoiceStatus = asyncHandler(async (req, res) => {
  const { status } = req.body
  if (!status) return sendError(res, 'Status is required.', 400)
  const result = await financeService.updateInvoiceStatus(req.user._id, req.params.id, status)
  return sendSuccess(res, result, 'Invoice status updated.')
})

const downloadInvoice = asyncHandler(async (req, res) => {
  const result = await financeService.downloadInvoice(req.params.id)
  return sendSuccess(res, result, 'Download URL generated.')
})

// ── REFUNDS ────────────────────────────────────────────────────────────────
const getRefunds = asyncHandler(async (req, res) => {
  const result = await financeService.getRefunds(req.query)
  return sendSuccess(res, result, 'Refunds fetched.')
})

const processRefund = asyncHandler(async (req, res) => {
  const { paymentId, amount, reason } = req.body
  if (!paymentId) return sendError(res, 'paymentId is required.', 400)
  if (!amount)    return sendError(res, 'amount is required.', 400)
  if (!reason)    return sendError(res, 'reason is required.', 400)
  const result = await financeService.processRefund(req.user._id, paymentId, parseFloat(amount), reason)
  return sendSuccess(res, result, result.message, 201)
})

const updateRefundStatus = asyncHandler(async (req, res) => {
  const { status } = req.body
  if (!status) return sendError(res, 'Status is required.', 400)
  const result = await financeService.updateRefundStatus(req.user._id, req.params.id, status)
  return sendSuccess(res, result, 'Refund status updated.')
})

// ── COMMISSIONS ────────────────────────────────────────────────────────────
const getCommissions = asyncHandler(async (req, res) => {
  const result = await financeService.getCommissions(req.query)
  return sendSuccess(res, result, 'Commissions fetched.')
})

const approveCommission = asyncHandler(async (req, res) => {
  const result = await financeService.approveCommission(req.user._id, req.params.id)
  return sendSuccess(res, result, result.message)
})

const rejectCommission = asyncHandler(async (req, res) => {
  const { reason } = req.body
  if (!reason) return sendError(res, 'Rejection reason is required.', 400)
  const result = await financeService.rejectCommission(req.user._id, req.params.id, reason)
  return sendSuccess(res, result, result.message)
})

const getCommissionRules = asyncHandler(async (req, res) => {
  const result = await financeService.getCommissionRules()
  return sendSuccess(res, result, 'Commission rules fetched.')
})

// ── PAYOUTS ────────────────────────────────────────────────────────────────
const getPayouts = asyncHandler(async (req, res) => {
  const result = await financeService.getPayoutRequests(req.query)
  return sendSuccess(res, result, 'Payout requests fetched.')
})

const approvePayout = asyncHandler(async (req, res) => {
  const result = await financeService.approvePayoutRequest(req.user._id, req.params.id)
  return sendSuccess(res, result, result.message)
})

const rejectPayout = asyncHandler(async (req, res) => {
  const { reason } = req.body
  if (!reason) return sendError(res, 'Rejection reason is required.', 400)
  const result = await financeService.rejectPayoutRequest(req.user._id, req.params.id, reason)
  return sendSuccess(res, result, result.message)
})

const processPayout = asyncHandler(async (req, res) => {
  const { transactionRef } = req.body
  if (!transactionRef) return sendError(res, 'transactionRef is required.', 400)
  const result = await financeService.processPayoutPayment(req.user._id, req.params.id, transactionRef)
  return sendSuccess(res, result, result.message)
})

// ── GST REPORTS ────────────────────────────────────────────────────────────
const getGSTReports = asyncHandler(async (req, res) => {
  const result = await financeService.getGSTReports(req.query)
  return sendSuccess(res, result, 'GST report fetched.')
})

const exportGSTReports = asyncHandler(async (req, res) => {
  const csv = await financeService.exportGSTReports(req.query)
  res.setHeader('Content-Type', 'text/csv')
  res.setHeader('Content-Disposition', 'attachment; filename=gst-report.csv')
  return res.send(csv)
})

// ── TRANSACTIONS ───────────────────────────────────────────────────────────
const getTransactions = asyncHandler(async (req, res) => {
  const result = await financeService.getTransactions(req.query)
  return sendSuccess(res, result, 'Transactions fetched.')
})

const exportTransactions = asyncHandler(async (req, res) => {
  const csv = await financeService.exportTransactions(req.query)
  res.setHeader('Content-Type', 'text/csv')
  res.setHeader('Content-Disposition', 'attachment; filename=transactions.csv')
  return res.send(csv)
})

// ── REVENUE ────────────────────────────────────────────────────────────────
const getRevenue = asyncHandler(async (req, res) => {
  const result = await financeService.getRevenueReport(req.query)
  return sendSuccess(res, result, 'Revenue report fetched.')
})

const exportRevenue = asyncHandler(async (req, res) => {
  const csv = await financeService.exportRevenueReport(req.query)
  res.setHeader('Content-Type', 'text/csv')
  res.setHeader('Content-Disposition', 'attachment; filename=revenue-report.csv')
  return res.send(csv)
})

// ── WALLETS ────────────────────────────────────────────────────────────────
const getAllWallets = asyncHandler(async (req, res) => {
  const result = await financeService.getAllWallets(req.query)
  return sendSuccess(res, result, 'Wallets fetched.')
})

const getWalletByUser = asyncHandler(async (req, res) => {
  const result = await financeService.getWalletByUserId(req.params.userId)
  return sendSuccess(res, result, 'Wallet fetched.')
})

// ── NOTIFICATIONS ──────────────────────────────────────────────────────────
const getNotifications = asyncHandler(async (req, res) => {
  const result = await financeService.getMyNotifications(req.user._id, req.query)
  return sendSuccess(res, result, 'Notifications fetched.')
})

const markNotifRead = asyncHandler(async (req, res) => {
  const result = await financeService.markNotificationRead(req.user._id, req.params.id)
  return sendSuccess(res, result, 'Notification marked as read.')
})

const markAllNotifsRead = asyncHandler(async (req, res) => {
  const result = await financeService.markAllNotificationsRead(req.user._id)
  return sendSuccess(res, result, result.message)
})

module.exports = {
  getDashboard,
  getPayments, exportPayments, getPaymentById, verifyPayment, updatePaymentStatus,
  getInvoices, createInvoice, exportInvoices, getInvoiceById, updateInvoiceStatus, downloadInvoice,
  getRefunds, processRefund, updateRefundStatus,
  getCommissions, approveCommission, rejectCommission, getCommissionRules,
  getPayouts, approvePayout, rejectPayout, processPayout,
  getGSTReports, exportGSTReports,
  getTransactions, exportTransactions,
  getRevenue, exportRevenue,
  getAllWallets, getWalletByUser,
  getNotifications, markNotifRead, markAllNotifsRead
}
