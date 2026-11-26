const express = require('express')
const router = express.Router()
const ctrl = require('./counselor.controller')
const { verifyToken } = require('../../middleware/auth.middleware')
const { authorize } = require('../../middleware/rbac.middleware')

// Apply verifyToken + authorize('counselor') to ALL routes in this file
router.use(verifyToken)
router.use(authorize('counselor'))

// ■■ Dashboard ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
router.get('/dashboard', ctrl.getDashboard)

// ■■ Profile ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
router.get('/profile', ctrl.getProfile)
router.put('/profile', ctrl.updateProfile)

// ■■ Performance ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
router.get('/performance', ctrl.getPerformance)

// ■■ Students ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
// NOTE: /students must come before /students/:id
router.get('/students', ctrl.getMyStudents)
router.get('/students/:id', ctrl.getStudentDetail)
router.post('/students/:id/notes', ctrl.addStudentNote)
router.get('/students/:id/notes', ctrl.getStudentNotes)
router.post('/students/:id/recommend', ctrl.recommendColleges)

// ■■ Colleges (for recommendation search) ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
router.get('/colleges', ctrl.getCollegesForReco)

// ■■ Leads ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
// NOTE: /leads route before /leads/:id
router.get('/leads', ctrl.getMyLeads)
router.get('/leads/:id', ctrl.getLeadById)
router.patch('/leads/:id/status', ctrl.updateLeadStatus)
router.post('/leads/:id/notes', ctrl.addLeadNote)
router.post('/leads/:id/convert', ctrl.convertLead)

// ■■ Calls ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
router.post('/calls', ctrl.scheduleCalls)
router.get('/calls', ctrl.getMyCalls)
router.patch('/calls/:id/outcome', ctrl.updateCallOutcome)
router.patch('/calls/:id/cancel', ctrl.cancelCall)

// ■■ Applications (via assigned counselor on Application) ■■■■■■■■■■■■■■■■■■■■
// NOTE: /stats must come BEFORE /:id to avoid Express treating "stats" as an ID
router.get('/applications/stats', ctrl.getMyApplicationStats)
router.get('/applications', ctrl.getMyApplications)
router.get('/applications/:id', ctrl.getMyApplicationById)

// ■■ Sessions ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
router.get('/sessions', ctrl.getMySessions)
router.post('/sessions', ctrl.scheduleSession)
router.get('/sessions/:id', ctrl.getMySessionById)
router.patch('/sessions/:id/status', ctrl.updateMySessionStatus)
router.patch('/sessions/:id/cancel', ctrl.cancelMySession)

// ■■ Tickets ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
router.get('/tickets', ctrl.getMyTickets)
router.get('/tickets/:id', ctrl.getMyTicketById)
router.post('/tickets/:id/reply', ctrl.replyToMyTicket)

// ■■ Notifications ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
router.get('/notifications', ctrl.getNotifications)
router.patch('/notifications/:id/read', ctrl.markNotifRead)
router.post('/notifications/mark-all-read', ctrl.markAllNotifsRead)

module.exports = router