const counselorService = require('./counselor.service')
const { sendSuccess, sendError } = require('../../common/utils/response')
const { asyncHandler } = require('../../common/utils/helpers')

// ■■ PROFILE ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
const getProfile = asyncHandler(async (req, res) => {
  const result = await counselorService.getMyProfile(req.user._id)
  return sendSuccess(res, result, 'Profile fetched successfully.')
})

const updateProfile = asyncHandler(async (req, res) => {
  const result = await counselorService.updateMyProfile(req.user._id, req.body)
  return sendSuccess(res, result, 'Profile updated successfully.')
})

// ■■ DASHBOARD ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
const getDashboard = asyncHandler(async (req, res) => {
  const result = await counselorService.getMyDashboard(req.user._id)
  return sendSuccess(res, result, 'Dashboard loaded.')
})

// ■■ STUDENTS ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
const getMyStudents = asyncHandler(async (req, res) => {
  const result = await counselorService.getMyStudents(req.user._id, req.query)
  return sendSuccess(res, result, 'Students fetched successfully.')
})

const getStudentDetail = asyncHandler(async (req, res) => {
  const result = await counselorService.getStudentDetail(req.user._id, req.params.id)
  return sendSuccess(res, result, 'Student detail fetched.')
})

const addStudentNote = asyncHandler(async (req, res) => {
  if (!req.body.note) return sendError(res, 'Note text is required.', 400)
  const result = await counselorService.addStudentNote(
    req.user._id, req.params.id, req.body.note
  )
  return sendSuccess(res, result, result.message, 201)
})

const getStudentNotes = asyncHandler(async (req, res) => {
  const result = await counselorService.getStudentNotes(req.user._id, req.params.id)
  return sendSuccess(res, result, 'Notes fetched.')
})

const recommendColleges = asyncHandler(async (req, res) => {
  const { collegeIds, message } = req.body
  if (!collegeIds || !Array.isArray(collegeIds) || collegeIds.length === 0) {
    return sendError(res, 'collegeIds array is required.', 400)
  }
  const result = await counselorService.recommendCollegesToStudent(
    req.user._id, req.params.id, collegeIds, message
  )
  return sendSuccess(res, result, result.message)
})

// ■■ LEADS ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
const getMyLeads = asyncHandler(async (req, res) => {
  const result = await counselorService.getMyLeads(req.user._id, req.query)
  return sendSuccess(res, result, 'Leads fetched successfully.')
})

const getLeadById = asyncHandler(async (req, res) => {
  const result = await counselorService.getLeadById(req.user._id, req.params.id)
  return sendSuccess(res, result, 'Lead fetched.')
})

const updateLeadStatus = asyncHandler(async (req, res) => {
  const { status, note } = req.body
  if (!status) return sendError(res, 'Status is required.', 400)
  const result = await counselorService.updateLeadStatus(
    req.user._id, req.params.id, status, note
  )
  return sendSuccess(res, result, 'Lead status updated.')
})

const addLeadNote = asyncHandler(async (req, res) => {
  if (!req.body.note) return sendError(res, 'Note text is required.', 400)
  const result = await counselorService.addLeadNote(
    req.user._id, req.params.id, req.body.note, req.body.nextFollowUpDate
  )
  return sendSuccess(res, result, result.message, 201)
})

const convertLead = asyncHandler(async (req, res) => {
  const result = await counselorService.convertLeadToStudent(
    req.user._id, req.params.id, req.body
  )
  return sendSuccess(res, result, result.message, 201)
})

// ■■ CALLS ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
const scheduleCalls = asyncHandler(async (req, res) => {
  const result = await counselorService.scheduleCall(req.user._id, req.body)
  return sendSuccess(res, result, result.message, 201)
})

const getMyCalls = asyncHandler(async (req, res) => {
  const result = await counselorService.getMyCalls(req.user._id, req.query)
  return sendSuccess(res, result, 'Calls fetched.')
})

const updateCallOutcome = asyncHandler(async (req, res) => {
  const result = await counselorService.updateCallOutcome(
    req.user._id, req.params.id, req.body
  )
  return sendSuccess(res, result, result.message)
})

const cancelCall = asyncHandler(async (req, res) => {
  const result = await counselorService.cancelCall(
    req.user._id, req.params.id, req.body.reason
  )
  return sendSuccess(res, result, result.message)
})

// ■■ COLLEGES (for recommendation) ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
const getCollegesForReco = asyncHandler(async (req, res) => {
  const result = await counselorService.getCollegesForRecommendation(
    req.user._id, req.query
  )
  return sendSuccess(res, result, 'Colleges fetched.')
})

// ■■ PERFORMANCE ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
const getPerformance = asyncHandler(async (req, res) => {
  const result = await counselorService.getMyPerformance(req.user._id, req.query)
  return sendSuccess(res, result, 'Performance stats fetched.')
})

// ■■ NOTIFICATIONS ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
const getNotifications = asyncHandler(async (req, res) => {
  const result = await counselorService.getMyNotifications(req.user._id, req.query)
  return sendSuccess(res, result, 'Notifications fetched.')
})

const markNotifRead = asyncHandler(async (req, res) => {
  const result = await counselorService.markNotificationRead(req.user._id, req.params.id)
  return sendSuccess(res, result, 'Notification marked as read.')
})

const markAllNotifsRead = asyncHandler(async (req, res) => {
  const result = await counselorService.markAllNotificationsRead(req.user._id)
  return sendSuccess(res, result, result.message)
})

const getMyApplications = asyncHandler(async (req, res) => {
  const result = await counselorService.getMyApplications(req.user._id, req.query)
  return sendSuccess(res, result, 'Applications fetched.')
})

const getMyApplicationById = asyncHandler(async (req, res) => {
  const result = await counselorService.getMyApplicationById(req.user._id, req.params.id)
  return sendSuccess(res, result, 'Application fetched.')
})

const getMyApplicationStats = asyncHandler(async (req, res) => {
  const result = await counselorService.getMyApplicationStats(req.user._id)
  return sendSuccess(res, result, 'Application stats fetched.')
})

const getMySessions = asyncHandler(async (req, res) => {
  const result = await counselorService.getMySessions(req.user._id, req.query)
  return sendSuccess(res, result, 'Sessions fetched.')
})

const scheduleSession = asyncHandler(async (req, res) => {
  const result = await counselorService.scheduleSession(req.user._id, req.body)
  return sendSuccess(res, result, result.message, 201)
})

const getMySessionById = asyncHandler(async (req, res) => {
  const result = await counselorService.getMySessionById(req.user._id, req.params.id)
  return sendSuccess(res, result, 'Session fetched.')
})

const updateMySessionStatus = asyncHandler(async (req, res) => {
  const result = await counselorService.updateMySessionStatus(req.user._id, req.params.id, req.body.status)
  return sendSuccess(res, result, 'Session status updated.')
})

const cancelMySession = asyncHandler(async (req, res) => {
  const result = await counselorService.cancelMySession(req.user._id, req.params.id)
  return sendSuccess(res, result, result.message)
})

const getMyTickets = asyncHandler(async (req, res) => {
  const result = await counselorService.getMyTickets(req.user._id, req.query)
  return sendSuccess(res, result, 'Tickets fetched.')
})

const getMyTicketById = asyncHandler(async (req, res) => {
  const result = await counselorService.getMyTicketById(req.user._id, req.params.id)
  return sendSuccess(res, result, 'Ticket fetched.')
})

const replyToMyTicket = asyncHandler(async (req, res) => {
  if (!req.body.message) return sendError(res, 'Message is required.', 400)
  const result = await counselorService.replyToMyTicket(req.user._id, req.params.id, req.body.message)
  return sendSuccess(res, result, 'Reply sent.')
})

module.exports = {
  getProfile, updateProfile, getDashboard,
  getMyStudents, getStudentDetail, addStudentNote, getStudentNotes, recommendColleges,
  getMyLeads, getLeadById, updateLeadStatus, addLeadNote, convertLead,
  scheduleCalls, getMyCalls, updateCallOutcome, cancelCall,
  getCollegesForReco, getPerformance,
  getMyApplications, getMyApplicationById, getMyApplicationStats,
  getMySessions, scheduleSession, getMySessionById, updateMySessionStatus, cancelMySession,
  getMyTickets, getMyTicketById, replyToMyTicket,
  getNotifications, markNotifRead, markAllNotifsRead,
}