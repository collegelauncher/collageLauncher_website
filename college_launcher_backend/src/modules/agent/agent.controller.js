const agentService = require('./agent.service')
const { sendSuccess, sendError } = require('../../common/utils/response')
const { asyncHandler } = require('../../common/utils/helpers')

// ── PROFILE ────────────────────────────────────────────────────────────────
const getProfile = asyncHandler(async (req, res) => {
  const result = await agentService.getMyProfile(req.user._id)
  return sendSuccess(res, result, 'Profile fetched successfully.')
})

const updateProfile = asyncHandler(async (req, res) => {
  const result = await agentService.updateMyProfile(req.user._id, req.body)
  return sendSuccess(res, result, 'Profile updated successfully.')
})

// ── REFERRAL ───────────────────────────────────────────────────────────────
const getReferralLink = asyncHandler(async (req, res) => {
  const result = await agentService.getMyReferralLink(req.user._id)
  return sendSuccess(res, result, 'Referral link fetched.')
})

// ── DASHBOARD ──────────────────────────────────────────────────────────────
const getDashboard = asyncHandler(async (req, res) => {
  const result = await agentService.getMyDashboard(req.user._id)
  return sendSuccess(res, result, 'Dashboard loaded.')
})

// ── PERFORMANCE ────────────────────────────────────────────────────────────
const getPerformance = asyncHandler(async (req, res) => {
  const result = await agentService.getMyPerformance(req.user._id, req.query)
  return sendSuccess(res, result, 'Performance stats fetched.')
})

// ── REFERRED STUDENTS ──────────────────────────────────────────────────────
const getMyStudents = asyncHandler(async (req, res) => {
  const result = await agentService.getMyReferredStudents(req.user._id, req.query)
  return sendSuccess(res, result, 'Referred students fetched.')
})

const getStudentDetail = asyncHandler(async (req, res) => {
  const result = await agentService.getReferredStudentDetail(req.user._id, req.params.id)
  return sendSuccess(res, result, 'Student detail fetched.')
})

// ── KYC ────────────────────────────────────────────────────────────────────
const getMyKYC = asyncHandler(async (req, res) => {
  const result = await agentService.getMyKYC(req.user._id)
  return sendSuccess(res, result, 'KYC status fetched.')
})

const submitKYC = asyncHandler(async (req, res) => {
  const documents = req.body.documents
  if (!documents || (Array.isArray(documents) && documents.length === 0)) {
    return sendError(res, 'documents array is required.', 400)
  }
  const docsArray = Array.isArray(documents) ? documents : [documents]
  const result = await agentService.submitKYC(req.user._id, docsArray)
  return sendSuccess(res, result, result.message, 201)
})

// ── LEADS ──────────────────────────────────────────────────────────────────
const createLead = asyncHandler(async (req, res) => {
  const result = await agentService.createLead(req.user._id, req.body)
  return sendSuccess(res, result, 'Lead created successfully.', 201)
})

const getMyLeads = asyncHandler(async (req, res) => {
  const result = await agentService.getMyLeads(req.user._id, req.query)
  return sendSuccess(res, result, 'Leads fetched successfully.')
})

const updateLeadStatus = asyncHandler(async (req, res) => {
  const { status, note } = req.body
  if (!status) return sendError(res, 'Status is required.', 400)
  const result = await agentService.updateLeadStatus(req.user._id, req.params.id, status, note)
  return sendSuccess(res, result, 'Lead status updated.')
})

// ── COMMISSIONS ────────────────────────────────────────────────────────────
const getCommissions = asyncHandler(async (req, res) => {
  const result = await agentService.getMyCommissions(req.user._id, req.query)
  return sendSuccess(res, result, 'Commissions fetched.')
})

// ── EARNINGS ───────────────────────────────────────────────────────────────
const getEarnings = asyncHandler(async (req, res) => {
  const result = await agentService.getMyEarnings(req.user._id, req.query)
  return sendSuccess(res, result, 'Earnings fetched.')
})

// ── WALLET ─────────────────────────────────────────────────────────────────
const getWallet = asyncHandler(async (req, res) => {
  const result = await agentService.getMyWallet(req.user._id)
  return sendSuccess(res, result, 'Wallet fetched.')
})

// ── PAYOUTS ────────────────────────────────────────────────────────────────
const requestPayout = asyncHandler(async (req, res) => {
  const result = await agentService.requestPayout(req.user._id, req.body)
  return sendSuccess(res, result, result.message, 201)
})

const getPayoutHistory = asyncHandler(async (req, res) => {
  const result = await agentService.getMyPayoutHistory(req.user._id, req.query)
  return sendSuccess(res, result, 'Payout history fetched.')
})

const cancelPayout = asyncHandler(async (req, res) => {
  const result = await agentService.cancelPayoutRequest(req.user._id, req.params.id)
  return sendSuccess(res, result, result.message)
})

// ── NOTIFICATIONS ──────────────────────────────────────────────────────────
const getNotifications = asyncHandler(async (req, res) => {
  const result = await agentService.getMyNotifications(req.user._id, req.query)
  return sendSuccess(res, result, 'Notifications fetched.')
})

const markNotifRead = asyncHandler(async (req, res) => {
  const result = await agentService.markNotificationRead(req.user._id, req.params.id)
  return sendSuccess(res, result, 'Notification marked as read.')
})

const markAllNotifsRead = asyncHandler(async (req, res) => {
  const result = await agentService.markAllNotificationsRead(req.user._id)
  return sendSuccess(res, result, result.message)
})

module.exports = {
  getProfile,
  updateProfile,
  getReferralLink,
  getDashboard,
  getPerformance,
  getMyStudents,
  getStudentDetail,
  getMyKYC,
  submitKYC,
  createLead,
  getMyLeads,
  updateLeadStatus,
  getCommissions,
  getEarnings,
  getWallet,
  requestPayout,
  getPayoutHistory,
  cancelPayout,
  getNotifications,
  markNotifRead,
  markAllNotifsRead
}
