const express = require('express')
const router = express.Router()
const controller = require('./college.controller')
const { verifyToken, enforceCollegeAccess } = require('../../middleware/auth.middleware')
const { authorize } = require('../../middleware/rbac.middleware')
const { uploadLogo, uploadBanner } = require('../../middleware/upload.middleware')

// ── Global Middleware ─────────────────────────────────────────
router.use(verifyToken)
router.use(authorize('college', 'super_admin'))

// ── Shorthand helper ──────────────────────────────────────────
// enforceCollegeAccess ko array mein wrap karo taaki har route pe
// seedha [eca] likh sako — clean aur DRY
const eca = [enforceCollegeAccess]

// ■■ SETUP — enforceCollegeAccess NAHI lagega ■■■■■■■■■■■■■■■■
// College exist nahi karta abhi, isliye eca bypass
router.post('/setup', controller.setupProfile)
router.get('/my-colleges', controller.getMyCollegesList)
router.put('/profile/:id', controller.updateProfileById)
router.delete('/profile/:id', controller.deleteCollegeProfile)

// ■■ Drafts (Bypasses enforceCollegeAccess so new/pending colleges can use it) ■■
router.post('/draft', controller.saveDraft)
router.get('/draft', controller.getDraft)
router.delete('/draft', controller.deleteDraft)

// ■■ Dashboard ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
router.get('/dashboard', ...eca, controller.getDashboard)

// ■■ Profile ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
router.get('/profile', ...eca, controller.getProfile)
router.put('/profile', ...eca, controller.updateProfile)
router.post('/profile/logo', ...eca, ...uploadLogo, controller.uploadLogo)
router.post('/profile/banner', ...eca, ...uploadBanner, controller.uploadBanner)

// ■■ Courses ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
router.get('/courses', ...eca, controller.getMyCourses)
router.post('/courses', ...eca, controller.addCourse)
router.put('/courses/:index', ...eca, controller.updateCourse)
router.delete('/courses/:index', ...eca, controller.deleteCourse)

// ■■ Applications ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
// NOTE: /stats PEHLE aana chahiye /:id se — warna Express /:id mein match kar leta hai
router.get('/applications/stats', ...eca, controller.getApplicationStats)
router.get('/applications', ...eca, controller.getApplications)
router.get('/applications/:id', ...eca, controller.getApplicationById)
router.patch('/applications/:id/decision', ...eca, controller.makeDecision)

// ■■ Leads ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
router.get('/leads/stats', ...eca, controller.getLeadStats)
router.get('/leads', ...eca, controller.getLeadDashboard)

// ■■ Invoices ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
router.get('/invoices', ...eca, controller.getInvoices)
router.get('/invoices/:id/download', ...eca, controller.downloadInvoice)

// ■■ Contract ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
router.get('/contract', ...eca, controller.getContract)

// ■■ Communication ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
router.post('/communication/email', ...eca, controller.sendBulkEmail)
router.post('/communication/whatsapp', ...eca, controller.sendBulkWhatsApp)

// ■■ Notifications ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
router.get('/notifications', ...eca, controller.getNotifications)
router.patch('/notifications/:id/read', ...eca, controller.markNotifRead)
router.post('/notifications/mark-all-read', ...eca, controller.markAllNotifsRead)

module.exports = router