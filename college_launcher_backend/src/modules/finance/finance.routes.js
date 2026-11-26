const express = require('express')
const router  = express.Router()
const ctrl    = require('./finance.controller')
const { verifyToken } = require('../../middleware/auth.middleware')
const { authorize }   = require('../../middleware/rbac.middleware')

// ALL routes: verifyToken + authorize('finance', 'super_admin')
router.use(verifyToken)
router.use(authorize('finance', 'super_admin'))

// ── Dashboard ──────────────────────────────────────────────────────────────
router.get('/dashboard', ctrl.getDashboard)

// ── Payments ───────────────────────────────────────────────────────────────
// NOTE: /export must be BEFORE /:id to avoid route conflict
router.get('/payments/export',       ctrl.exportPayments)
router.get('/payments',              ctrl.getPayments)
router.get('/payments/:id',          ctrl.getPaymentById)
router.patch('/payments/:id/verify', ctrl.verifyPayment)
router.patch('/payments/:id/status', ctrl.updatePaymentStatus)

// ── Invoices ───────────────────────────────────────────────────────────────
// NOTE: /export and /download must be before /:id
router.get('/invoices/export',          ctrl.exportInvoices)
router.get('/invoices',                 ctrl.getInvoices)
router.post('/invoices',                ctrl.createInvoice)
router.get('/invoices/:id',             ctrl.getInvoiceById)
router.patch('/invoices/:id/status',    ctrl.updateInvoiceStatus)
router.get('/invoices/:id/download',    ctrl.downloadInvoice)

// ── Refunds ────────────────────────────────────────────────────────────────
router.get('/refunds',               ctrl.getRefunds)
router.post('/refunds',              ctrl.processRefund)
router.patch('/refunds/:id/status',  ctrl.updateRefundStatus)

// ── Commission Rules (before /commissions/:id routes) ─────────────────────
router.get('/commission-rules', ctrl.getCommissionRules)

// ── Commissions ────────────────────────────────────────────────────────────
router.get('/commissions',                    ctrl.getCommissions)
router.patch('/commissions/:id/approve',      ctrl.approveCommission)
router.patch('/commissions/:id/reject',       ctrl.rejectCommission)

// ── Payouts ────────────────────────────────────────────────────────────────
router.get('/payouts',               ctrl.getPayouts)
router.patch('/payouts/:id/approve', ctrl.approvePayout)
router.patch('/payouts/:id/reject',  ctrl.rejectPayout)
router.patch('/payouts/:id/process', ctrl.processPayout)

// ── GST Reports ────────────────────────────────────────────────────────────
// NOTE: /export before /:id pattern
router.get('/gst-reports/export', ctrl.exportGSTReports)
router.get('/gst-reports',        ctrl.getGSTReports)

// ── Transactions ───────────────────────────────────────────────────────────
router.get('/transactions/export', ctrl.exportTransactions)
router.get('/transactions',        ctrl.getTransactions)

// ── Revenue ────────────────────────────────────────────────────────────────
router.get('/revenue/export', ctrl.exportRevenue)
router.get('/revenue',        ctrl.getRevenue)

// ── Wallets ────────────────────────────────────────────────────────────────
router.get('/wallets',           ctrl.getAllWallets)
router.get('/wallets/:userId',   ctrl.getWalletByUser)

// ── Notifications ──────────────────────────────────────────────────────────
// NOTE: /mark-all-read must be BEFORE /:id/read to avoid conflict
router.post('/notifications/mark-all-read', ctrl.markAllNotifsRead)
router.get('/notifications',               ctrl.getNotifications)
router.patch('/notifications/:id/read',    ctrl.markNotifRead)

module.exports = router
