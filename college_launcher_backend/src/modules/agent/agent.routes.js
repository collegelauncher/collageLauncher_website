const express = require('express')
const router = express.Router()
const ctrl = require('./agent.controller')
const { verifyToken } = require('../../middleware/auth.middleware')
const { authorize } = require('../../middleware/rbac.middleware')

// verifyToken + authorize('agent') on ALL routes
router.use(verifyToken)
router.use(authorize('agent'))

// ── Dashboard ──────────────────────────────────────────────────────────────
router.get('/dashboard', ctrl.getDashboard)

// ── Profile ────────────────────────────────────────────────────────────────
router.get('/profile',  ctrl.getProfile)
router.put('/profile',  ctrl.updateProfile)

// ── Performance ────────────────────────────────────────────────────────────
router.get('/performance', ctrl.getPerformance)

// ── Referral ───────────────────────────────────────────────────────────────
router.get('/referral-link', ctrl.getReferralLink)

// ── Referred Students ─────────────────────────────────────────────────────
// NOTE: /students must be before /students/:id
router.get('/students',     ctrl.getMyStudents)
router.get('/students/:id', ctrl.getStudentDetail)

// ── KYC ────────────────────────────────────────────────────────────────────
router.get('/kyc',         ctrl.getMyKYC)
router.post('/kyc/submit', ctrl.submitKYC)

// ── Leads ──────────────────────────────────────────────────────────────────
router.get('/leads',               ctrl.getMyLeads)
router.post('/leads',              ctrl.createLead)
router.patch('/leads/:id/status',  ctrl.updateLeadStatus)

// ── Commissions ────────────────────────────────────────────────────────────
router.get('/commissions', ctrl.getCommissions)

// ── Earnings ───────────────────────────────────────────────────────────────
router.get('/earnings', ctrl.getEarnings)

// ── Wallet ─────────────────────────────────────────────────────────────────
router.get('/wallet', ctrl.getWallet)

// ── Payouts ────────────────────────────────────────────────────────────────
// NOTE: /payouts/request must be before /payouts/:id/cancel
router.get('/payouts',               ctrl.getPayoutHistory)
router.post('/payouts/request',      ctrl.requestPayout)
router.patch('/payouts/:id/cancel',  ctrl.cancelPayout)

// ── Notifications ──────────────────────────────────────────────────────────
// NOTE: /notifications/mark-all-read must be before /notifications/:id/read
router.post('/notifications/mark-all-read',  ctrl.markAllNotifsRead)
router.get('/notifications',                 ctrl.getNotifications)
router.patch('/notifications/:id/read',      ctrl.markNotifRead)

module.exports = router
