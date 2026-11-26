const express = require('express')
const router = express.Router()
const controller = require('./student.controller')
const { verifyToken } = require('../../middleware/auth.middleware')
const { authorize } = require('../../middleware/rbac.middleware')
const { uploadAvatar, uploadDocument, uploadKYC, uploadFields } = require('../../middleware/upload.middleware')

// Apply to ALL routes in this file
router.use(verifyToken)
router.use(authorize('student', 'super_admin'))

// ─── Dashboard ────────────────────────────────────────────────
router.get('/dashboard', controller.getDashboard)

// ─── Profile ─────────────────────────────────────────────────
router.get('/profile', controller.getProfile)
router.put('/profile', controller.updateProfile)
router.get('/profile/academic', controller.getAcademicProfile)
router.put('/profile/academic', controller.updateAcademicProfile)
router.post('/profile/avatar', ...uploadAvatar, controller.updateAvatar)

// ─── College Search ──────────────────────────────────────────
router.get('/colleges/search', controller.searchColleges)
router.get('/colleges/compare', controller.compareColleges)
router.get('/colleges/ai-recommend', controller.getAIRecommendations)
router.get('/colleges/:id', controller.getCollegeDetail)
// NOTE: specific routes (search, compare, ai-recommend) MUST come before /:id

// ─── Applications ────────────────────────────────────────────
router.get('/applications', controller.getMyApplications)
router.post('/applications', controller.applyToCollege)

// ─── Application Drafts ──────────────────────────────────────
const draftController = require('./draft.controller')
router.post('/applications/draft', draftController.createOrUpdateDraft)
router.get('/applications/draft', draftController.getActiveDraft)
router.get('/applications/draft/:id', draftController.getDraftSummary)
router.post('/applications/draft/:id/submit', draftController.submitDraftUnified)
router.post('/applications/draft/:id/payment-order', draftController.createPaymentOrderUnified)
router.post('/applications/draft/:id/verify-payment', draftController.verifyPaymentUnified)

router.get('/applications/:id', controller.getMyApplicationById)
router.delete('/applications/:id', controller.withdrawApplication)
router.post('/applications/:id/documents', ...uploadDocument, controller.uploadDocument)
router.post('/documents', ...uploadDocument, controller.uploadProfileDocument)
router.get('/documents', controller.getMyDocuments)

// ─── Payments ────────────────────────────────────────────────
router.get('/payments', controller.getMyPayments)
router.post('/payments/create-order', controller.createPaymentOrder)
router.post('/payments/verify', controller.verifyPayment)

// ─── Counseling ──────────────────────────────────────────────
router.get('/counselors', controller.getAvailableCounselors)
router.post('/counseling/book', controller.bookCounseling)

// ─── KYC ─────────────────────────────────────────────────────
router.get('/kyc', controller.getMyKYC)
router.post('/kyc/submit', ...uploadFields([{ name: 'panCard', maxCount: 1 }, { name: 'aadhaarCard', maxCount: 1 }]), controller.submitKYC)

// ─── Tickets ─────────────────────────────────────────────────
router.get('/tickets', controller.getMyTickets)
router.post('/tickets', controller.createTicket)
router.get('/tickets/:id', controller.getMyTicketById)
router.post('/tickets/:id/reply', controller.replyToTicket)

// ─── Notifications ───────────────────────────────────────────
router.get('/notifications', controller.getMyNotifications)
router.patch('/notifications/:id/read', controller.markNotificationRead)
router.post('/notifications/mark-all-read', controller.markAllNotificationsRead)

module.exports = router
