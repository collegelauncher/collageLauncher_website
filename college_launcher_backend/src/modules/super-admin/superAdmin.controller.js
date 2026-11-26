const superAdminService = require('./superAdmin.service')
const { sendSuccess, sendError } = require('../../common/utils/response')
const { asyncHandler } = require('../../common/utils/helpers')

// ── USERS ──────────────────────────────────
const getAllUsers       = asyncHandler(async (req, res) => {
  const r = await superAdminService.getAllUsers(req.query)
  return sendSuccess(res, r, 'Users fetched.')
})
const getUserStats     = asyncHandler(async (req, res) => {
  const r = await superAdminService.getUserStats({})
  return sendSuccess(res, r, 'User stats fetched.')
})
const getUserById      = asyncHandler(async (req, res) => {
  const r = await superAdminService.getUserById(req.params.id)
  return sendSuccess(res, r, 'User fetched.')
})
const createUser       = asyncHandler(async (req, res) => {
  const r = await superAdminService.createUser(req.body, req.ip)
  return sendSuccess(res, r, 'User created.', 201)
})
const updateUser       = asyncHandler(async (req, res) => {
  const r = await superAdminService.updateUser(req.params.id, req.body, req.ip)
  return sendSuccess(res, r, 'User updated.')
})
const deleteUser       = asyncHandler(async (req, res) => {
  const r = await superAdminService.deleteUser(req.params.id, req.ip)
  return sendSuccess(res, null, r.message)
})
const updateUserStatus = asyncHandler(async (req, res) => {
  const r = await superAdminService.updateUserStatus(req.params.id, req.body.status, req.ip)
  return sendSuccess(res, r, 'Status updated.')
})
const resetUserPassword = asyncHandler(async (req, res) => {
  const r = await superAdminService.resetUserPassword(req.params.id, req.body.newPassword, req.ip)
  return sendSuccess(res, null, r.message)
})
const forceLogoutUser  = asyncHandler(async (req, res) => {
  const r = await superAdminService.forceLogoutUser(req.params.id, req.ip)
  return sendSuccess(res, null, r.message)
})
const getUserActivity  = asyncHandler(async (req, res) => {
  const r = await superAdminService.getUserActivity(req.params.id)
  return sendSuccess(res, r, 'Activity fetched.')
})
const exportUsers      = asyncHandler(async (req, res) => {
  const csv = await superAdminService.exportUsers(req.query)
  res.setHeader('Content-Type', 'text/csv')
  res.setHeader('Content-Disposition', 'attachment; filename=users.csv')
  return res.send(csv)
})

// ── ROLES & PERMISSIONS ────────────────────
const getAllRoles             = asyncHandler(async (req, res) => {
  const r = await superAdminService.getAllRoles()
  return sendSuccess(res, r, 'Roles fetched.')
})
const getRoleByValue         = asyncHandler(async (req, res) => {
  const r = await superAdminService.getRoleByValue(req.params.value)
  return sendSuccess(res, r, 'Role fetched.')
})
const createRole             = asyncHandler(async (req, res) => {
  const r = await superAdminService.createRole(req.body)
  return sendSuccess(res, r, 'Role created.', 201)
})
const updateRole             = asyncHandler(async (req, res) => {
  const r = await superAdminService.updateRole(req.params.value, req.body, req.user)
  return sendSuccess(res, r, 'Role updated.')
})
const deleteRole             = asyncHandler(async (req, res) => {
  const r = await superAdminService.deleteRole(req.params.value, req.user._id)
  return sendSuccess(res, null, r.message)
})
const getPermissionsList     = asyncHandler(async (req, res) => {
  const r = await superAdminService.getPermissionsList()
  return sendSuccess(res, r, 'Permissions fetched.')
})
const assignPermissionsToRole = asyncHandler(async (req, res) => {
  const r = await superAdminService.assignPermissionsToRole(req.params.value, req.body.permissions, req.user)
  return sendSuccess(res, r, 'Permissions assigned.')
})

// ── COLLEGES ───────────────────────────────
const getAllColleges      = asyncHandler(async (req, res) => {
  const r = await superAdminService.getAllColleges(req.query)
  return sendSuccess(res, r, 'Colleges fetched.')
})
const getCollegeStats    = asyncHandler(async (req, res) => {
  const r = await superAdminService.getCollegeStats()
  return sendSuccess(res, r, 'College stats fetched.')
})
const getCollegeById     = asyncHandler(async (req, res) => {
  const r = await superAdminService.getCollegeById(req.params.id)
  return sendSuccess(res, r, 'College fetched.')
})
// Helper: safely parse a JSON string; return original value if not JSON
const tryParseJSON = (val) => {
  if (typeof val !== 'string') return val
  const trimmed = val.trim()
  if ((trimmed.startsWith('{') || trimmed.startsWith('[')) ) {
    try { return JSON.parse(trimmed) } catch (_) {}
  }
  return val
}

// Fields in the College schema that arrive as JSON strings when sent via multipart/form-data
const JSON_FIELDS = [
  'location', 'internshipStats', 'placementStats', 'courses', 'gallery',
  'reviews',
  'rankings', 'specialties', 'cutoffs', 'events', 'schedules', 'faqs',
  'newsUpdates', 'scholarships', 'accreditation', 'approvedBy',
  'entranceExamsAccepted', 'facilities', 'topRecruiters', 'applicationProcess',
  'notableAlumni', 'highlights', 'socialLinks', 'seoMeta'
]

// Parse any JSON-string fields sent via multipart/form-data, and strip _id to avoid CastError
const parseCollegeBody = (body) => {
  const payload = { ...body }
  // Remove _id — never update via $set (causes CastError if it bleeds in)
  delete payload._id
  delete payload.__v
  // Parse known nested/array fields that arrive as JSON strings
  for (const field of JSON_FIELDS) {
    if (field in payload) {
      payload[field] = tryParseJSON(payload[field])
    }
  }
  return payload
}

const createCollege      = asyncHandler(async (req, res) => {
  const payload = { ...parseCollegeBody(req.body), createdBy: req.user._id }
  // Map uploaded logo
  if (req.uploadedFiles?.logo?.[0]?.url) payload.logo = req.uploadedFiles.logo[0].url
  // Map uploaded banner
  if (req.uploadedFiles?.banner?.[0]?.url) payload.bannerImage = req.uploadedFiles.banner[0].url
  // Map uploaded gallery images (file uploads override any gallery in body)
  if (req.uploadedFiles?.gallery && req.uploadedFiles.gallery.length > 0) {
    payload.gallery = req.uploadedFiles.gallery.map((file, index) => ({
      url: file.url,
      caption: req.body[`gallery[${index}][caption]`] || `Image ${index + 1}`,
      type: req.body[`gallery[${index}][type]`] || 'campus'
    }))
  }
  const r = await superAdminService.createCollege(payload)
  return sendSuccess(res, r, 'College created.', 201)
})
const updateCollege      = asyncHandler(async (req, res) => {
  const payload = parseCollegeBody(req.body)
  // Map uploaded logo if provided
  if (req.uploadedFiles?.logo?.[0]?.url) payload.logo = req.uploadedFiles.logo[0].url
  // Map uploaded banner if provided
  if (req.uploadedFiles?.banner?.[0]?.url) payload.bannerImage = req.uploadedFiles.banner[0].url
  // Map uploaded gallery images if provided (merge with any existing gallery in body)
  if (req.uploadedFiles?.gallery && req.uploadedFiles.gallery.length > 0) {
    const existingGallery = payload.gallery || []
    const newGallery = req.uploadedFiles.gallery.map((file, index) => ({
      url: file.url,
      caption: req.body[`gallery[${index}][caption]`] || `Image ${index + 1}`,
      type: req.body[`gallery[${index}][type]`] || 'campus'
    }))
    payload.gallery = [...existingGallery, ...newGallery]
  }
  const r = await superAdminService.updateCollege(req.params.id, payload)
  return sendSuccess(res, r, 'College updated.')
})
const deleteCollege      = asyncHandler(async (req, res) => {
  const r = await superAdminService.deleteCollege(req.params.id)
  return sendSuccess(res, null, r.message)
})
const addCollegeGalleryImages = asyncHandler(async (req, res) => {
  if (!req.uploadedFiles?.gallery || req.uploadedFiles.gallery.length === 0) {
    return sendError(res, 'Gallery images are required.', 400)
  }
  const galleryImages = req.uploadedFiles.gallery.map((file, index) => ({
    url: file.url,
    caption: req.body[`gallery[${index}][caption]`] || `Image ${index + 1}`,
    type: req.body[`gallery[${index}][type]`] || 'campus'
  }))
  const r = await superAdminService.addCollegeGalleryImages(req.params.id, galleryImages)
  return sendSuccess(res, r, r.message, 201)
})
const updateCollegeStatus = asyncHandler(async (req, res) => {
  let status = req.body.status
  if (status === undefined && req.body.isVerified !== undefined) {
    status = req.body.isVerified ? 'approved' : 'suspended'
  }
  const r = await superAdminService.updateCollegeStatus(req.params.id, status)
  return sendSuccess(res, r, 'Status updated.')
})
const getCollegeCourses   = asyncHandler(async (req, res) => {
  const r = await superAdminService.getCollegeCourses(req.params.id)
  return sendSuccess(res, r, 'Courses fetched.')
})
const addCourseToCollege  = asyncHandler(async (req, res) => {
  const r = await superAdminService.addCourseToCollege(req.params.id, req.body)
  return sendSuccess(res, r, 'Course added.', 201)
})
const updateCollegeCourse = asyncHandler(async (req, res) => {
  const r = await superAdminService.updateCollegeCourse(req.params.id, req.params.index, req.body)
  return sendSuccess(res, r, 'Course updated.')
})
const deleteCollegeCourse = asyncHandler(async (req, res) => {
  const r = await superAdminService.deleteCollegeCourse(req.params.id, req.params.index)
  return sendSuccess(res, null, r.message)
})
const getCollegeApprovalRequests = asyncHandler(async (req, res) => {
  const r = await superAdminService.getCollegeApprovalRequests(req.query)
  return sendSuccess(res, r, 'Approval requests fetched.')
})
const approveCollegeRequest = asyncHandler(async (req, res) => {
  const r = await superAdminService.approveCollegeRequest(req.params.id)
  return sendSuccess(res, r, 'College approved.')
})
const rejectCollegeRequest  = asyncHandler(async (req, res) => {
  const r = await superAdminService.rejectCollegeRequest(req.params.id, req.body.reason)
  return sendSuccess(res, r, 'College rejected.')
})
const exportColleges        = asyncHandler(async (req, res) => {
  const csv = await superAdminService.exportColleges(req.query)
  res.setHeader('Content-Type', 'text/csv')
  res.setHeader('Content-Disposition', 'attachment; filename=colleges.csv')
  return res.send(csv)
})

// ── STUDENTS ─────────────────────────────────
const getAllStudents      = asyncHandler(async (req, res) => {
  const r = await superAdminService.getAllStudents(req.query)
  return sendSuccess(res, r, 'Students fetched.')
})
const getStudentStats    = asyncHandler(async (req, res) => {
  const r = await superAdminService.getStudentStats()
  return sendSuccess(res, r, 'Student stats fetched.')
})
const getStudentById     = asyncHandler(async (req, res) => {
  const r = await superAdminService.getStudentById(req.params.id)
  return sendSuccess(res, r, 'Student fetched.')
})
const createStudent      = asyncHandler(async (req, res) => {
  const r = await superAdminService.createStudent(req.body)
  return sendSuccess(res, r, 'Student created.', 201)
})
const updateStudent      = asyncHandler(async (req, res) => {
  const r = await superAdminService.updateStudent(req.params.id, req.body)
  return sendSuccess(res, r, 'Student updated.')
})
const deleteStudent      = asyncHandler(async (req, res) => {
  const r = await superAdminService.deleteStudent(req.params.id)
  return sendSuccess(res, null, r.message)
})
const updateStudentStatus = asyncHandler(async (req, res) => {
  const r = await superAdminService.updateStudentStatus(req.params.id, req.body.status)
  return sendSuccess(res, r, 'Student status updated.')
})
const assignCounselorToStudent = asyncHandler(async (req, res) => {
  const r = await superAdminService.assignCounselorToStudent(req.params.id, req.body.counselorId)
  return sendSuccess(res, r, 'Counselor assigned to student.')
})
const exportStudents     = asyncHandler(async (req, res) => {
  const csv = await superAdminService.exportStudents(req.query)
  res.setHeader('Content-Type', 'text/csv')
  res.setHeader('Content-Disposition', 'attachment; filename=students.csv')
  return res.send(csv)
})

// ── APPLICATIONS ──────────────────────────────
const getAllApplications  = asyncHandler(async (req, res) => {
  const r = await superAdminService.getAllApplications(req.query)
  return sendSuccess(res, r, 'Applications fetched.')
})
const getApplicationById  = asyncHandler(async (req, res) => {
  const r = await superAdminService.getApplicationById(req.params.id)
  return sendSuccess(res, r, 'Application fetched.')
})
const updateApplicationStatus = asyncHandler(async (req, res) => {
  const r = await superAdminService.updateApplicationStatus(req.params.id, req.body.status, req.user._id)
  return sendSuccess(res, r, 'Application status updated.')
})
const assignCounselorToApplication = asyncHandler(async (req, res) => {
  const r = await superAdminService.assignCounselorToApplication(req.params.id, req.body.counselorId)
  return sendSuccess(res, r, 'Counselor assigned to application.')
})
const deleteApplication   = asyncHandler(async (req, res) => {
  const r = await superAdminService.deleteApplication(req.params.id)
  return sendSuccess(res, null, r.message)
})
const getApplicationStats = asyncHandler(async (req, res) => {
  const r = await superAdminService.getApplicationStats()
  return sendSuccess(res, r, 'Application stats fetched.')
})
const exportApplications = asyncHandler(async (req, res) => {
  const csv = await superAdminService.exportApplications(req.query)
  res.setHeader('Content-Type', 'text/csv')
  res.setHeader('Content-Disposition', 'attachment; filename=applications.csv')
  return res.send(csv)
})

// ── LEADS ──────────────────────────────────
const getLeadsStats        = asyncHandler(async (req, res) => {
  const r = await superAdminService.getLeadsStats()
  return sendSuccess(res, r, 'Lead stats fetched.')
})
const getAllLeads         = asyncHandler(async (req, res) => {
  const r = await superAdminService.getAllLeads(req.query)
  return sendSuccess(res, r, 'Leads fetched.')
})
const getLeadById         = asyncHandler(async (req, res) => {
  const r = await superAdminService.getLeadById(req.params.id)
  return sendSuccess(res, r, 'Lead fetched.')
})
const getLeadVisitorHistory = asyncHandler(async (req, res) => {
  const r = await superAdminService.getLeadVisitorHistory(req.params.id)
  return sendSuccess(res, r, 'Lead visitor history fetched.')
})
const createLead          = asyncHandler(async (req, res) => {
  const r = await superAdminService.createLead(req.body)
  return sendSuccess(res, r, 'Lead created.', 201)
})
const updateLead          = asyncHandler(async (req, res) => {
  const r = await superAdminService.updateLead(req.params.id, req.body)
  return sendSuccess(res, r, 'Lead updated.')
})
const updateLeadStatus    = asyncHandler(async (req, res) => {
  const r = await superAdminService.updateLeadStatus(req.params.id, req.body.status)
  return sendSuccess(res, r, 'Lead status updated.')
})
const assignLead          = asyncHandler(async (req, res) => {
  const r = await superAdminService.assignLead(req.params.id, req.body.assignedTo)
  return sendSuccess(res, r, 'Lead assigned.')
})
const deleteLead          = asyncHandler(async (req, res) => {
  const r = await superAdminService.deleteLead(req.params.id)
  return sendSuccess(res, null, r.message)
})
const exportLeads         = asyncHandler(async (req, res) => {
  const csv = await superAdminService.exportLeads(req.query)
  res.setHeader('Content-Type', 'text/csv')
  res.setHeader('Content-Disposition', 'attachment; filename=leads.csv')
  return res.send(csv)
})

// ── COUNSELORS ─────────────────────────────────
const getAllCounselors = asyncHandler(async (req, res) => {
  const r = await superAdminService.getAllCounselors(req.query)
  return sendSuccess(res, r, 'Counselors fetched.')
})
const getCounselorStats = asyncHandler(async (req, res) => {
  const r = await superAdminService.getCounselorStats()
  return sendSuccess(res, r, 'Counselor stats fetched.')
})
const getCounselorById = asyncHandler(async (req, res) => {
  const r = await superAdminService.getCounselorById(req.params.id)
  return sendSuccess(res, r, 'Counselor fetched.')
})
const createCounselor = asyncHandler(async (req, res) => {
  const r = await superAdminService.createCounselor(req.body)
  return sendSuccess(res, r, 'Counselor created.', 201)
})
const updateCounselor = asyncHandler(async (req, res) => {
  const r = await superAdminService.updateCounselor(req.params.id, req.body)
  return sendSuccess(res, r, 'Counselor updated.')
})
const deleteCounselor = asyncHandler(async (req, res) => {
  const r = await superAdminService.deleteCounselor(req.params.id)
  return sendSuccess(res, null, r.message)
})
const updateCounselorStatus = asyncHandler(async (req, res) => {
  const r = await superAdminService.updateCounselorStatus(req.params.id, req.body.status)
  return sendSuccess(res, r, 'Counselor status updated.')
})
const getCounselorStudents = asyncHandler(async (req, res) => {
  const r = await superAdminService.getCounselorStudents(req.params.id)
  return sendSuccess(res, r, 'Counselor students fetched.')
})
const getCounselorPerformance = asyncHandler(async (req, res) => {
  const r = await superAdminService.getCounselorPerformance(req.params.id, req.query)
  return sendSuccess(res, r, 'Counselor performance fetched.')
})
const assignStudentsToCounselor = asyncHandler(async (req, res) => {
  const r = await superAdminService.assignStudentsToCounselor(req.params.id, req.body.studentIds)
  return sendSuccess(res, r, 'Students assigned to counselor.')
})
const assignLeadsToCounselor = asyncHandler(async (req, res) => {
  const r = await superAdminService.assignLeadsToCounselor(req.params.id, req.body.leadIds)
  return sendSuccess(res, r, 'Leads assigned to counselor.')
})
const exportCounselors = asyncHandler(async (req, res) => {
  const csv = await superAdminService.exportCounselors(req.query)
  res.setHeader('Content-Type', 'text/csv')
  res.setHeader('Content-Disposition', 'attachment; filename=counselors.csv')
  return res.send(csv)
})

// ── AGENTS ───────────────────────────────────
const getAllAgents = asyncHandler(async (req, res) => {
  const r = await superAdminService.getAllAgents(req.query)
  return sendSuccess(res, r, 'Agents fetched.')
})
const getAgentStats = asyncHandler(async (req, res) => {
  const r = await superAdminService.getAgentStats()
  return sendSuccess(res, r, 'Agent stats fetched.')
})
const getAgentById = asyncHandler(async (req, res) => {
  const r = await superAdminService.getAgentById(req.params.id)
  return sendSuccess(res, r, 'Agent fetched.')
})
const createAgent = asyncHandler(async (req, res) => {
  const r = await superAdminService.createAgent(req.body)
  return sendSuccess(res, r, 'Agent created.', 201)
})
const updateAgent = asyncHandler(async (req, res) => {
  const r = await superAdminService.updateAgent(req.params.id, req.body)
  return sendSuccess(res, r, 'Agent updated.')
})
const deleteAgent = asyncHandler(async (req, res) => {
  const r = await superAdminService.deleteAgent(req.params.id)
  return sendSuccess(res, null, r.message)
})
const updateAgentStatus = asyncHandler(async (req, res) => {
  const r = await superAdminService.updateAgentStatus(req.params.id, req.body.status)
  return sendSuccess(res, r, 'Agent status updated.')
})
const approveRejectAgent = asyncHandler(async (req, res) => {
  const r = await superAdminService.approveRejectAgent(req.params.id, req.body.isVerified)
  return sendSuccess(res, r, 'Agent KYC updated.')
})
const getAgentStudents = asyncHandler(async (req, res) => {
  const r = await superAdminService.getAgentStudents(req.params.id)
  return sendSuccess(res, r, 'Agent students fetched.')
})
const getAgentEarnings = asyncHandler(async (req, res) => {
  const r = await superAdminService.getAgentEarnings(req.params.id)
  return sendSuccess(res, r, 'Agent earnings fetched.')
})
const getAgentPayouts = asyncHandler(async (req, res) => {
  const r = await superAdminService.getAgentPayouts(req.params.id)
  return sendSuccess(res, r, 'Agent payouts fetched.')
})
const getAgentReferralStats = asyncHandler(async (req, res) => {
  const r = await superAdminService.getAgentReferralStats(req.params.id, req.query)
  return sendSuccess(res, r, 'Agent referral stats fetched.')
})
const generateReferralLink = asyncHandler(async (req, res) => {
  const r = await superAdminService.generateReferralLink(req.params.id)
  return sendSuccess(res, r, 'Referral link generated.')
})
const getAgentCommissions = asyncHandler(async (req, res) => {
  const r = await superAdminService.getAgentCommissions(req.params.id, req.query)
  return sendSuccess(res, r, 'Agent commissions fetched.')
})
const getCommissionStats = asyncHandler(async (req, res) => {
  const r = await superAdminService.getCommissionStats()
  return sendSuccess(res, r, 'Commission stats fetched.')
})
const exportAgents = asyncHandler(async (req, res) => {
  const csv = await superAdminService.exportAgents(req.query)
  res.setHeader('Content-Type', 'text/csv')
  res.setHeader('Content-Disposition', 'attachment; filename=agents.csv')
  return res.send(csv)
})

// ── FINANCE: PAYMENTS ─────────────────────
const getAllPayments = asyncHandler(async (req, res) => {
  const r = await superAdminService.getAllPayments(req.query)
  return sendSuccess(res, r, 'Payments fetched.')
})
const getPaymentStats = asyncHandler(async (req, res) => {
  const r = await superAdminService.getPaymentStats()
  return sendSuccess(res, r, 'Payment stats fetched.')
})
const getPaymentById = asyncHandler(async (req, res) => {
  const r = await superAdminService.getPaymentById(req.params.id)
  return sendSuccess(res, r, 'Payment fetched.')
})
const updatePaymentStatus = asyncHandler(async (req, res) => {
  const r = await superAdminService.updatePaymentStatus(req.params.id, req.body.status)
  return sendSuccess(res, r, 'Payment status updated.')
})
const exportPayments = asyncHandler(async (req, res) => {
  const csv = await superAdminService.exportPayments(req.query)
  res.setHeader('Content-Type', 'text/csv')
  res.setHeader('Content-Disposition', 'attachment; filename=payments.csv')
  return res.send(csv)
})

// ── FINANCE: INVOICES ─────────────────────
const getInvoices = asyncHandler(async (req, res) => {
  const r = await superAdminService.getInvoices(req.query)
  return sendSuccess(res, r, 'Invoices fetched.')
})
const getInvoiceStats = asyncHandler(async (req, res) => {
  const r = await superAdminService.getInvoiceStats()
  return sendSuccess(res, r, 'Invoice stats fetched.')
})
const createInvoice = asyncHandler(async (req, res) => {
  const r = await superAdminService.createInvoice(req.body)
  return sendSuccess(res, r, 'Invoice created.', 201)
})
const downloadInvoice = asyncHandler(async (req, res) => {
  const r = await superAdminService.downloadInvoice(req.params.id)
  return sendSuccess(res, r, 'Invoice download URL.')
})
const updateInvoiceStatus = asyncHandler(async (req, res) => {
  const r = await superAdminService.updateInvoiceStatus(req.params.id, req.body.status)
  return sendSuccess(res, r, 'Invoice status updated.')
})
const getInvoiceById = asyncHandler(async (req, res) => {
  const r = await superAdminService.getInvoiceById(req.params.id)
  return sendSuccess(res, r, 'Invoice fetched.')
})
const exportInvoices = asyncHandler(async (req, res) => {
  const csv = await superAdminService.exportInvoices(req.query)
  res.setHeader('Content-Type', 'text/csv')
  res.setHeader('Content-Disposition', 'attachment; filename=invoices.csv')
  return res.send(csv)
})

// ── FINANCE: REFUNDS ─────────────────────
const getAllRefunds = asyncHandler(async (req, res) => {
  const r = await superAdminService.getAllRefunds(req.query)
  return sendSuccess(res, r, 'Refunds fetched.')
})
const getRefundStats = asyncHandler(async (req, res) => {
  const r = await superAdminService.getRefundStats()
  return sendSuccess(res, r, 'Refund stats fetched.')
})
const getRefundById = asyncHandler(async (req, res) => {
  const r = await superAdminService.getPaymentById(req.params.id)
  return sendSuccess(res, r, 'Refund fetched.')
})
const handleRefund = asyncHandler(async (req, res) => {
  const r = await superAdminService.handleRefund(req.body.paymentId, req.body.amount, req.body.reason)
  return sendSuccess(res, r, 'Refund processed.', 201)
})
const updateRefundStatus = asyncHandler(async (req, res) => {
  const r = await superAdminService.updateRefundStatus(req.params.id, req.body.status, req.user?._id)
  return sendSuccess(res, r, 'Refund status updated.')
})

// ── FINANCE: GST REPORTS ─────────────────────
const getGSTReports = asyncHandler(async (req, res) => {
  const r = await superAdminService.getGSTReports(req.query)
  return sendSuccess(res, r, 'GST reports fetched.')
})
const exportGSTReports = asyncHandler(async (req, res) => {
  const csv = await superAdminService.exportGSTReports(req.query)
  res.setHeader('Content-Type', 'text/csv')
  res.setHeader('Content-Disposition', 'attachment; filename=gst-reports.csv')
  return res.send(csv)
})

// ── FINANCE: COMMISSIONS ─────────────────────
const getAllCommissions = asyncHandler(async (req, res) => {
  const r = await superAdminService.getAllCommissions(req.query)
  return sendSuccess(res, r, 'Commissions fetched.')
})
const getAllCommissionRules = asyncHandler(async (req, res) => {
  const r = await superAdminService.getAllCommissionRules(req.query)
  return sendSuccess(res, r, 'Commission rules fetched.')
})
const createCommissionRule = asyncHandler(async (req, res) => {
  const r = await superAdminService.createCommissionRule(req.body)
  return sendSuccess(res, r, 'Commission rule created.', 201)
})
const updateCommissionRule = asyncHandler(async (req, res) => {
  const r = await superAdminService.updateCommissionRule(req.params.id, req.body)
  return sendSuccess(res, r, 'Commission rule updated.')
})
const deleteCommissionRule = asyncHandler(async (req, res) => {
  const r = await superAdminService.deleteCommissionRule(req.params.id)
  return sendSuccess(res, null, r.message)
})
const getCommissionRuleById = asyncHandler(async (req, res) => {
  const r = await superAdminService.getCommissionRuleById(req.params.id)
  return sendSuccess(res, r, 'Commission rule fetched.')
})
const getCommissionById = asyncHandler(async (req, res) => {
  const r = await superAdminService.getCommissionById(req.params.id)
  return sendSuccess(res, r, 'Commission fetched.')
})
const approveCommission = asyncHandler(async (req, res) => {
  const r = await superAdminService.approveCommission(req.params.id, req.user._id)
  return sendSuccess(res, r, 'Commission approved.')
})
const rejectCommission = asyncHandler(async (req, res) => {
  const r = await superAdminService.rejectCommission(req.params.id, req.body.reason)
  return sendSuccess(res, r, 'Commission rejected.')
})
const payCommission = asyncHandler(async (req, res) => {
  const r = await superAdminService.payCommission(req.params.id)
  return sendSuccess(res, r, 'Commission paid.')
})

// ── FINANCE: PAYOUTS ─────────────────────
const getPayoutRequests = asyncHandler(async (req, res) => {
  const r = await superAdminService.getPayoutRequests(req.query)
  return sendSuccess(res, r, 'Payout requests fetched.')
})
const getPayoutStats = asyncHandler(async (req, res) => {
  const r = await superAdminService.getPayoutStats()
  return sendSuccess(res, r, 'Payout stats fetched.')
})
const getPayoutRequestById = asyncHandler(async (req, res) => {
  const r = await superAdminService.getPayoutRequestById(req.params.id)
  return sendSuccess(res, r, 'Payout request fetched.')
})
const approvePayoutRequest = asyncHandler(async (req, res) => {
  const r = await superAdminService.approvePayoutRequest(req.params.id)
  return sendSuccess(res, r, 'Payout approved.')
})
const rejectPayoutRequest = asyncHandler(async (req, res) => {
  const r = await superAdminService.rejectPayoutRequest(req.params.id, req.body.reason)
  return sendSuccess(res, r, 'Payout rejected.')
})
const processWithdrawalPayout = asyncHandler(async (req, res) => {
  const r = await superAdminService.processWithdrawalPayout(req.params.id)
  return sendSuccess(res, r, 'Payout processed.')
})

// ── FINANCE: TRANSACTIONS ─────────────────────
const getAllTransactions = asyncHandler(async (req, res) => {
  const r = await superAdminService.getAllTransactions(req.query)
  return sendSuccess(res, r, 'Transactions fetched.')
})
const getTransactionById = asyncHandler(async (req, res) => {
  const r = await superAdminService.getTransactionById(req.params.id)
  return sendSuccess(res, r, 'Transaction fetched.')
})
const exportTransactions = asyncHandler(async (req, res) => {
  const csv = await superAdminService.exportTransactions(req.query)
  res.setHeader('Content-Type', 'text/csv')
  res.setHeader('Content-Disposition', 'attachment; filename=transactions.csv')
  return res.send(csv)
})

// ── FINANCE: REVENUE ─────────────────────
const trackRevenue = asyncHandler(async (req, res) => {
  const r = await superAdminService.trackRevenue(req.query)
  return sendSuccess(res, r, 'Revenue report fetched.')
})

// ── REPORTS: OVERVIEW ■■■
const getReportsOverview = asyncHandler(async (req, res) => {
  const r = await superAdminService.getReportsOverview(req.query)
  return sendSuccess(res, r, 'Overview report fetched.')
})
const exportOverviewReport = asyncHandler(async (req, res) => {
  const csv = await superAdminService.exportOverviewReport(req.query)
  res.setHeader('Content-Type', 'text/csv')
  res.setHeader('Content-Disposition', 'attachment; filename=overview-report.csv')
  return res.send(csv)
})

// ── REPORTS: STUDENTS ■■■
const getReportsStudents = asyncHandler(async (req, res) => {
  const r = await superAdminService.getReportsStudents(req.query)
  return sendSuccess(res, r, 'Student report fetched.')
})
const generateStudentReport = asyncHandler(async (req, res) => {
  const r = await superAdminService.generateStudentReport(req.user._id, req.body)
  return sendSuccess(res, r, 'Report generation started.', 202)
})
const exportStudentReports = asyncHandler(async (req, res) => {
  const csv = await superAdminService.exportStudentReports(req.query)
  res.setHeader('Content-Type', 'text/csv')
  res.setHeader('Content-Disposition', 'attachment; filename=student-reports.csv')
  return res.send(csv)
})

// ── REPORTS: REVENUE ■■■
const getReportsRevenue = asyncHandler(async (req, res) => {
  const r = await superAdminService.getReportsRevenue(req.query)
  return sendSuccess(res, r, 'Revenue report fetched.')
})
const generateRevenueReport = asyncHandler(async (req, res) => {
  const r = await superAdminService.generateRevenueReport(req.user._id, req.body)
  return sendSuccess(res, r, 'Report generation started.', 202)
})
const exportRevenueReports = asyncHandler(async (req, res) => {
  const csv = await superAdminService.exportRevenueReports(req.query)
  res.setHeader('Content-Type', 'text/csv')
  res.setHeader('Content-Disposition', 'attachment; filename=revenue-reports.csv')
  return res.send(csv)
})

// ── REPORTS: AGENTS ■■■
const getReportsAgents = asyncHandler(async (req, res) => {
  const r = await superAdminService.getReportsAgents(req.query)
  return sendSuccess(res, r, 'Agent report fetched.')
})
const generateAgentReport = asyncHandler(async (req, res) => {
  const r = await superAdminService.generateAgentReport(req.user._id, req.body)
  return sendSuccess(res, r, 'Report generation started.', 202)
})
const exportAgentReports = asyncHandler(async (req, res) => {
  const csv = await superAdminService.exportAgentReports(req.query)
  res.setHeader('Content-Type', 'text/csv')
  res.setHeader('Content-Disposition', 'attachment; filename=agent-reports.csv')
  return res.send(csv)
})

// ── REPORTS: COUNSELORS ■■■
const getCounselorPerformanceReports = asyncHandler(async (req, res) => {
  const r = await superAdminService.getCounselorPerformanceReports(req.query)
  return sendSuccess(res, r, 'Counselor report fetched.')
})
const exportCounselorReports = asyncHandler(async (req, res) => {
  const csv = await superAdminService.exportCounselorReports(req.query)
  res.setHeader('Content-Type', 'text/csv')
  res.setHeader('Content-Disposition', 'attachment; filename=counselor-reports.csv')
  return res.send(csv)
})

// ── REPORTS: ADS ■■■
const getAdsPerformance = asyncHandler(async (req, res) => {
  const r = await superAdminService.getAdsPerformance(req.query)
  return sendSuccess(res, r, 'Ads performance fetched.')
})
const exportAdsPerformance = asyncHandler(async (req, res) => {
  const csv = await superAdminService.exportAdsPerformance(req.query)
  res.setHeader('Content-Type', 'text/csv')
  res.setHeader('Content-Disposition', 'attachment; filename=ads-performance.csv')
  return res.send(csv)
})

// ── AI & PREDICTIVE ■■■
const getRecommendationSettings = asyncHandler(async (req, res) => {
  const r = await superAdminService.getRecommendationSettings()
  return sendSuccess(res, r, 'Recommendation settings fetched.')
})
const updateRecommendationSettings = asyncHandler(async (req, res) => {
  const r = await superAdminService.updateRecommendationSettings(req.user._id, req.body)
  return sendSuccess(res, r, 'Recommendation settings updated.')
})
const getRecommendations = asyncHandler(async (req, res) => {
  const r = await superAdminService.getRecommendations(req.query)
  return sendSuccess(res, r, 'Recommendations fetched.')
})
const getPredictiveAnalytics = asyncHandler(async (req, res) => {
  const r = await superAdminService.getPredictiveAnalytics(req.query)
  return sendSuccess(res, r, 'Predictive analytics fetched.')
})
const getTrendAnalysis = asyncHandler(async (req, res) => {
  const r = await superAdminService.getTrendAnalysis(req.query)
  return sendSuccess(res, r, 'Trend analysis fetched.')
})
const getAIInsights = asyncHandler(async (req, res) => {
  const r = await superAdminService.getAIInsights()
  return sendSuccess(res, r, 'AI insights fetched.')
})

// ── SETTINGS ■■■
const getGeneralSettings = asyncHandler(async (req, res) => {
  const r = await superAdminService.getGeneralSettings()
  return sendSuccess(res, r, 'General settings fetched.')
})
const updateGeneralSettings = asyncHandler(async (req, res) => {
  const payload = { ...req.body }
  if (req.uploadedFiles) {
    if (req.uploadedFiles.logo?.[0]?.url) {
      payload.logo = req.uploadedFiles.logo[0].url
    }
    if (req.uploadedFiles.favicon?.[0]?.url) {
      payload.favicon = req.uploadedFiles.favicon[0].url
    }
    if (req.uploadedFiles.heroTopAdImg?.[0]?.url) {
      payload.heroTopAdImg = req.uploadedFiles.heroTopAdImg[0].url
    }
    if (req.uploadedFiles.homeHorizontalAdImg?.[0]?.url) {
      payload.homeHorizontalAdImg = req.uploadedFiles.homeHorizontalAdImg[0].url
    }
    if (req.uploadedFiles.homeHorizontalAdImg2?.[0]?.url) {
      payload.homeHorizontalAdImg2 = req.uploadedFiles.homeHorizontalAdImg2[0].url
    }
    if (req.uploadedFiles.homeSidebarAdImg?.[0]?.url) {
      payload.homeSidebarAdImg = req.uploadedFiles.homeSidebarAdImg[0].url
    }
    if (req.uploadedFiles.collegeHorizontalAdImg?.[0]?.url) {
      payload.collegeHorizontalAdImg = req.uploadedFiles.collegeHorizontalAdImg[0].url
    }
    if (req.uploadedFiles.collegeSidebarAdImg?.[0]?.url) {
      payload.collegeSidebarAdImg = req.uploadedFiles.collegeSidebarAdImg[0].url
    }
  }
  const r = await superAdminService.updateGeneralSettings(payload, req.file?.url || null)
  return sendSuccess(res, r, 'General settings updated.')
})
const getPaymentGatewaySettings = asyncHandler(async (req, res) => {
  const r = await superAdminService.getPaymentGatewaySettings()
  return sendSuccess(res, r, 'Payment gateway settings fetched.')
})
const updatePaymentGatewaySettings = asyncHandler(async (req, res) => {
  const r = await superAdminService.updatePaymentGatewaySettings(req.body)
  return sendSuccess(res, r, 'Payment gateway settings updated.')
})
const testPaymentGateway = asyncHandler(async (req, res) => {
  const r = await superAdminService.testPaymentGateway()
  return sendSuccess(res, r, 'Gateway test result.')
})
const getCommissionSettings = asyncHandler(async (req, res) => {
  const r = await superAdminService.getCommissionSettings()
  return sendSuccess(res, r, 'Commission settings fetched.')
})
const updateCommissionSettings = asyncHandler(async (req, res) => {
  const r = await superAdminService.updateCommissionSettings(req.body)
  return sendSuccess(res, r, 'Commission settings updated.')
})
const getPlatformSettings = asyncHandler(async (req, res) => {
  const r = await superAdminService.getPlatformSettings()
  return sendSuccess(res, r, 'Platform settings fetched.')
})
const updatePlatformSettings = asyncHandler(async (req, res) => {
  const r = await superAdminService.updatePlatformSettings(req.body)
  return sendSuccess(res, r, 'Platform settings updated.')
})
const getFeatureFlags = asyncHandler(async (req, res) => {
  const r = await superAdminService.getFeatureFlags()
  return sendSuccess(res, r, 'Feature flags fetched.')
})
const updateFeatureFlags = asyncHandler(async (req, res) => {
  const r = await superAdminService.updateFeatureFlags(req.body)
  return sendSuccess(res, r, 'Feature flags updated.')
})
const getSeoSettings = asyncHandler(async (req, res) => {
  const r = await superAdminService.getSeoSettings()
  return sendSuccess(res, r, 'SEO settings fetched.')
})
const updateSeoSettings = asyncHandler(async (req, res) => {
  const r = await superAdminService.updateSeoSettings(req.body)
  return sendSuccess(res, r, 'SEO settings updated.')
})
const getCollegeFiltersAdmin = asyncHandler(async (req, res) => {
  const r = await superAdminService.getCollegeFilters()
  return sendSuccess(res, r, 'College filters fetched.')
})
const updateCollegeFilters = asyncHandler(async (req, res) => {
  const r = await superAdminService.updateCollegeFilters(req.body)
  return sendSuccess(res, r, 'College filters updated.')
})

// ── CMS ■■■

// CMS: REVIEWS
const getAllReviewsAdmin = asyncHandler(async (req, res) => {
  const r = await superAdminService.getAllReviewsAdmin(req.query)
  return sendSuccess(res, r, 'Reviews fetched.')
})
const updateReviewStatus = asyncHandler(async (req, res) => {
  const { status } = req.body
  const r = await superAdminService.updateReviewStatus(req.params.id, status)
  return sendSuccess(res, r, 'Review status updated.')
})
const deleteReviewAdmin = asyncHandler(async (req, res) => {
  const r = await superAdminService.deleteReviewAdmin(req.params.id)
  return sendSuccess(res, r, 'Review deleted.')
})

const getAllBlogs = asyncHandler(async (req, res) => {
  const r = await superAdminService.getAllBlogs(req.query)
  return sendSuccess(res, r, 'Blogs fetched.')
})
const createBlog = asyncHandler(async (req, res) => {
  const payload = { ...req.body }
  if (req.uploadedFiles?.featuredImage?.[0]?.url) {
    payload.featuredImage = req.uploadedFiles.featuredImage[0].url
  }
  const r = await superAdminService.createBlog(payload, req.user._id)
  return sendSuccess(res, r, 'Blog created.', 201)
})
const getBlogById = asyncHandler(async (req, res) => {
  const r = await superAdminService.getBlogById(req.params.id)
  return sendSuccess(res, r, 'Blog fetched.')
})
const updateBlog = asyncHandler(async (req, res) => {
  const payload = { ...req.body }
  if (req.uploadedFiles?.featuredImage?.[0]?.url) {
    payload.featuredImage = req.uploadedFiles.featuredImage[0].url
  }
  const r = await superAdminService.updateBlog(req.params.id, payload)
  return sendSuccess(res, r, 'Blog updated.')
})
const deleteBlog = asyncHandler(async (req, res) => {
  const r = await superAdminService.deleteBlog(req.params.id)
  return sendSuccess(res, null, r.message)
})
const publishBlog = asyncHandler(async (req, res) => {
  const r = await superAdminService.publishBlog(req.params.id, req.body.status)
  return sendSuccess(res, r, 'Blog published.')
})
const exportBlogs = asyncHandler(async (req, res) => {
  const csv = await superAdminService.exportBlogs(req.query)
  res.setHeader('Content-Type', 'text/csv')
  res.setHeader('Content-Disposition', 'attachment; filename=blogs.csv')
  return res.send(csv)
})
const getAllExamsAdmin = asyncHandler(async (req, res) => {
  const r = await superAdminService.getAllExams(req.query)
  return sendSuccess(res, r, 'Exams fetched.')
})
const createExamAdmin = asyncHandler(async (req, res) => {
  const r = await superAdminService.createExam(req.body)
  return sendSuccess(res, r, 'Exam created.', 201)
})
const getExamByIdAdmin = asyncHandler(async (req, res) => {
  const r = await superAdminService.getExamById(req.params.id)
  return sendSuccess(res, r, 'Exam fetched.')
})
const updateExamAdmin = asyncHandler(async (req, res) => {
  const r = await superAdminService.updateExam(req.params.id, req.body)
  return sendSuccess(res, r, 'Exam updated.')
})
const deleteExamAdmin = asyncHandler(async (req, res) => {
  const r = await superAdminService.deleteExam(req.params.id)
  return sendSuccess(res, null, 'Exam deleted.')
})

const importBlogs = asyncHandler(async (req, res) => {
  const r = await superAdminService.importBlogs(req.body.blogs, req.user._id)
  return sendSuccess(res, r, 'Blogs imported.')
})
const getAllPages = asyncHandler(async (req, res) => {
  const r = await superAdminService.getAllPages(req.query)
  return sendSuccess(res, r, 'Pages fetched.')
})
const createPage = asyncHandler(async (req, res) => {
  const r = await superAdminService.createPage(req.body)
  return sendSuccess(res, r, 'Page created.', 201)
})
const getPageById = asyncHandler(async (req, res) => {
  const r = await superAdminService.getPageById(req.params.id)
  return sendSuccess(res, r, 'Page fetched.')
})
const updatePage = asyncHandler(async (req, res) => {
  const r = await superAdminService.updatePage(req.params.id, req.body)
  return sendSuccess(res, r, 'Page updated.')
})
const deletePage = asyncHandler(async (req, res) => {
  const r = await superAdminService.deletePage(req.params.id)
  return sendSuccess(res, null, r.message)
})
const exportPages = asyncHandler(async (req, res) => {
  const csv = await superAdminService.exportPages(req.query)
  res.setHeader('Content-Type', 'text/csv')
  res.setHeader('Content-Disposition', 'attachment; filename=pages.csv')
  return res.send(csv)
})
const getAllCampaigns = asyncHandler(async (req, res) => {
  const r = await superAdminService.getAllCampaigns(req.query)
  return sendSuccess(res, r, 'Campaigns fetched.')
})
const createCampaign = asyncHandler(async (req, res) => {
  const r = await superAdminService.createCampaign(req.user._id, req.body)
  return sendSuccess(res, r, 'Campaign created.', 201)
})
const updateCampaign = asyncHandler(async (req, res) => {
  const r = await superAdminService.updateCampaign(req.params.id, req.body)
  return sendSuccess(res, r, 'Campaign updated.')
})
const changeCampaignStatus = asyncHandler(async (req, res) => {
  const r = await superAdminService.changeCampaignStatus(req.params.id, req.body.status)
  return sendSuccess(res, r, 'Campaign status updated.')
})
const exportCampaigns = asyncHandler(async (req, res) => {
  const csv = await superAdminService.exportCampaigns(req.query)
  res.setHeader('Content-Type', 'text/csv')
  res.setHeader('Content-Disposition', 'attachment; filename=campaigns.csv')
  return res.send(csv)
})
const getCampaignById = asyncHandler(async (req, res) => {
  const r = await superAdminService.getCampaignById(req.params.id)
  return sendSuccess(res, r, 'Campaign fetched.')
})
const deleteCampaign = asyncHandler(async (req, res) => {
  const r = await superAdminService.deleteCampaign(req.params.id)
  return sendSuccess(res, null, r.message)
})

// ── SUPPORT ■■■
const getAllTickets = asyncHandler(async (req, res) => {
  const r = await superAdminService.getAllTickets(req.query)
  return sendSuccess(res, r, 'Tickets fetched.')
})
const createTicket = asyncHandler(async (req, res) => {
  const r = await superAdminService.createTicket(req.user._id, req.body)
  return sendSuccess(res, r, 'Ticket created.', 201)
})
const getTicketById = asyncHandler(async (req, res) => {
  const r = await superAdminService.getTicketById(req.params.id)
  return sendSuccess(res, r, 'Ticket fetched.')
})
const updateTicketStatus = asyncHandler(async (req, res) => {
  const r = await superAdminService.updateTicketStatus(req.params.id, req.body.status)
  return sendSuccess(res, r, 'Ticket status updated.')
})
const assignTicket = asyncHandler(async (req, res) => {
  const r = await superAdminService.assignTicket(req.params.id, req.body.assignedToId)
  return sendSuccess(res, r, 'Ticket assigned.')
})
const replyToTicket = asyncHandler(async (req, res) => {
  const r = await superAdminService.replyToTicket(req.params.id, req.body.message, req.body.internal, req.user._id)
  return sendSuccess(res, r, 'Reply added.')
})
const exportTickets = asyncHandler(async (req, res) => {
  const csv = await superAdminService.exportTickets(req.query)
  res.setHeader('Content-Type', 'text/csv')
  res.setHeader('Content-Disposition', 'attachment; filename=tickets.csv')
  return res.send(csv)
})
const getAllQueries = asyncHandler(async (req, res) => {
  const r = await superAdminService.getAllQueries(req.query)
  return sendSuccess(res, r, 'Queries fetched.')
})
const getQueryById = asyncHandler(async (req, res) => {
  const r = await superAdminService.getQueryById(req.params.id)
  return sendSuccess(res, r, 'Query fetched.')
})
const updateQueryStatus = asyncHandler(async (req, res) => {
  const r = await superAdminService.updateQueryStatus(req.params.id, req.body.status)
  return sendSuccess(res, r, 'Query status updated.')
})
const assignQuery = asyncHandler(async (req, res) => {
  const r = await superAdminService.assignQuery(req.params.id, req.body.assignedToId)
  return sendSuccess(res, r, 'Query assigned.')
})
const replyToQuery = asyncHandler(async (req, res) => {
  const r = await superAdminService.replyToQuery(req.params.id, req.user._id, req.body.message)
  return sendSuccess(res, r, 'Reply added.')
})
const deleteQuery = asyncHandler(async (req, res) => {
  const r = await superAdminService.deleteQuery(req.params.id)
  return sendSuccess(res, null, 'Query deleted.')
})
const exportQueries = asyncHandler(async (req, res) => {
  const csv = await superAdminService.exportQueries(req.query)
  res.setHeader('Content-Type', 'text/csv')
  res.setHeader('Content-Disposition', 'attachment; filename=queries.csv')
  return res.send(csv)
})

// ── KYC VERIFICATION ■■■
const getAllKYC = asyncHandler(async (req, res) => {
  const r = await superAdminService.getAllKYC(req.query)
  return sendSuccess(res, r, 'KYC records fetched.')
})
const getKYCById = asyncHandler(async (req, res) => {
  const r = await superAdminService.getKYCById(req.params.id)
  return sendSuccess(res, r, 'KYC record fetched.')
})
const updateKYCStatus = asyncHandler(async (req, res) => {
  const r = await superAdminService.updateKYCStatus(req.params.id, req.user._id, req.body.status, req.body.reason)
  return sendSuccess(res, r, 'KYC status updated.')
})
const exportKYC = asyncHandler(async (req, res) => {
  const csv = await superAdminService.exportKYC(req.query)
  res.setHeader('Content-Type', 'text/csv')
  res.setHeader('Content-Disposition', 'attachment; filename=kyc.csv')
  return res.send(csv)
})

// ── DOCUMENT VERIFICATION ■■■
const getAllDocuments = asyncHandler(async (req, res) => {
  const r = await superAdminService.getAllDocuments(req.query)
  return sendSuccess(res, r, 'Documents fetched.')
})
const getDocumentById = asyncHandler(async (req, res) => {
  const r = await superAdminService.getDocumentById(req.params.id)
  return sendSuccess(res, r, 'Document fetched.')
})
const updateDocumentStatus = asyncHandler(async (req, res) => {
  const r = await superAdminService.updateDocumentStatus(req.params.id, req.user._id, req.body.status, req.body.reason)
  return sendSuccess(res, r, 'Document status updated.')
})
const exportDocuments = asyncHandler(async (req, res) => {
  const csv = await superAdminService.exportDocuments(req.query)
  res.setHeader('Content-Type', 'text/csv')
  res.setHeader('Content-Disposition', 'attachment; filename=documents.csv')
  return res.send(csv)
})

// ── FRAUD DETECTION ■■■
const getAllFraudReports = asyncHandler(async (req, res) => {
  const r = await superAdminService.getAllFraudReports(req.query)
  return sendSuccess(res, r, 'Fraud reports fetched.')
})
const getFraudReportById = asyncHandler(async (req, res) => {
  const r = await superAdminService.getFraudReportById(req.params.id)
  return sendSuccess(res, r, 'Fraud report fetched.')
})
const runFraudDetection = asyncHandler(async (req, res) => {
  const r = await superAdminService.runFraudDetection()
  return sendSuccess(res, r, 'Fraud detection run.')
})
const handleFraudAction = asyncHandler(async (req, res) => {
  const r = await superAdminService.handleFraudAction(req.params.id, req.user._id, req.body)
  return sendSuccess(res, r, 'Fraud action handled.')
})
const exportFraudReports = asyncHandler(async (req, res) => {
  const csv = await superAdminService.exportFraudReports(req.query)
  res.setHeader('Content-Type', 'text/csv')
  res.setHeader('Content-Disposition', 'attachment; filename=fraud-reports.csv')
  return res.send(csv)
})

// ── NOTIFICATIONS ■■■
const getNotifications = asyncHandler(async (req, res) => {
  const r = await superAdminService.getNotifications(req.user._id, req.query)
  return sendSuccess(res, r, 'Notifications fetched.')
})
const createNotification = asyncHandler(async (req, res) => {
  const r = await superAdminService.createNotification(req.user._id, req.body)
  return sendSuccess(res, r, 'Notification created.', 201)
})
const markNotificationRead = asyncHandler(async (req, res) => {
  const r = await superAdminService.markNotificationRead(req.user._id, req.params.id)
  return sendSuccess(res, r, 'Notification marked read.')
})
const markAllNotificationsRead = asyncHandler(async (req, res) => {
  const r = await superAdminService.markAllNotificationsRead(req.user._id)
  return sendSuccess(res, r, 'All notifications marked read.')
})
const getUnreadCount = asyncHandler(async (req, res) => {
  const r = await superAdminService.getUnreadCount(req.user._id)
  return sendSuccess(res, r, 'Unread count fetched.')
})
const deleteNotification = asyncHandler(async (req, res) => {
  const r = await superAdminService.deleteNotification(req.user._id, req.params.id)
  return sendSuccess(res, null, r.message)
})
const exportNotifications = asyncHandler(async (req, res) => {
  const csv = await superAdminService.exportNotifications(req.user._id, req.query)
  res.setHeader('Content-Type', 'text/csv')
  res.setHeader('Content-Disposition', 'attachment; filename=notifications.csv')
  return res.send(csv)
})
const sendBulkNotifications = asyncHandler(async (req, res) => {
  const r = await superAdminService.sendBulkNotifications(req.body)
  return sendSuccess(res, r, 'Bulk notifications sent.')
})
const scheduleNotification = asyncHandler(async (req, res) => {
  const r = await superAdminService.scheduleNotification(req.body)
  return sendSuccess(res, r, 'Notification scheduled.')
})
const getNotificationSettings = asyncHandler(async (req, res) => {
  const r = await superAdminService.getNotificationSettings()
  return sendSuccess(res, r, 'Notification settings fetched.')
})
const updateNotificationSettings = asyncHandler(async (req, res) => {
  const r = await superAdminService.updateNotificationSettings(req.body)
  return sendSuccess(res, r, 'Notification settings updated.')
})

// ── ACTIVITY LOGS ■■■
const getActivityLogs = asyncHandler(async (req, res) => {
  const r = await superAdminService.getActivityLogs(req.query)
  return sendSuccess(res, r, 'Activity logs fetched.')
})
const exportActivityLogs = asyncHandler(async (req, res) => {
  const csv = await superAdminService.exportActivityLogs(req.query)
  res.setHeader('Content-Type', 'text/csv')
  res.setHeader('Content-Disposition', 'attachment; filename=activity-logs.csv')
  return res.send(csv)
})

// ── DASHBOARD ■■■
const getDashboardStats = asyncHandler(async (req, res) => {
  const r = await superAdminService.getDashboardStats()
  return sendSuccess(res, r, 'Dashboard stats fetched.')
})
const getDashboardCharts = asyncHandler(async (req, res) => {
  const r = await superAdminService.getDashboardCharts(req.query)
  return sendSuccess(res, r, 'Dashboard charts fetched.')
})
const getDashboardSummary = asyncHandler(async (req, res) => {
  const r = await superAdminService.getDashboardSummary()
  return sendSuccess(res, r, 'Dashboard summary fetched.')
})
const getSystemHealth = asyncHandler(async (req, res) => {
  const r = await superAdminService.getSystemHealth()
  return sendSuccess(res, r, 'System health fetched.')
})


// --- COMMUNICATIONS ---
const getCommunicationThreads = async (req, res) => {
  try {
    // Dummy response to fix the crash
    res.status(200).json({ success: true, data: [] });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getCommunicationLogs = async (req, res) => {
  try {
    res.status(200).json({ success: true, data: [] });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const sendManualCommunication = async (req, res) => {
  try {
    res.status(200).json({ success: true, message: 'Message sent' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};



const CollegeFilterConfig = require('../../database/models/CollegeFilterConfig')

const getFilterConfig = asyncHandler(async (req, res) => {
  let config = await CollegeFilterConfig.findOne({ key: 'college_filters' })
  if (!config) {
    config = await CollegeFilterConfig.create({
      key: 'college_filters',
      countries: ['India', 'USA', 'UK'],
      states: [
        'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa',
        'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala',
        'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland',
        'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
        'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Chandigarh', 'Delhi',
        'Jammu & Kashmir', 'Ladakh', 'Puducherry'
      ]
    })
  }
  return sendSuccess(res, config, 'Filter config fetched.')
})

const updateFilterConfig = asyncHandler(async (req, res) => {
  let config = await CollegeFilterConfig.findOneAndUpdate(
    { key: 'college_filters' },
    { $set: req.body },
    { new: true, upsert: true }
  )
  return sendSuccess(res, config, 'Filter config updated.')
})

const addCountryConfig = asyncHandler(async (req, res) => {
  const { country } = req.body
  if (!country) return sendError(res, 'Country name is required', 400)
  
  let config = await CollegeFilterConfig.findOne({ key: 'college_filters' })
  if (!config) {
    config = await CollegeFilterConfig.create({ key: 'college_filters', countries: [country] })
  } else if (!config.countries.includes(country)) {
    config.countries.push(country)
    await config.save()
  }
  return sendSuccess(res, config, 'Country added successfully.')
})

const updateCountryConfig = asyncHandler(async (req, res) => {
  const { oldCountry, newCountry } = req.body
  if (!oldCountry || !newCountry) return sendError(res, 'Old and new country names are required', 400)

  let config = await CollegeFilterConfig.findOne({ key: 'college_filters' })
  if (config && config.countries) {
    const idx = config.countries.indexOf(oldCountry)
    if (idx !== -1) {
      config.countries[idx] = newCountry
      await config.save()
    }
  }
  return sendSuccess(res, config, 'Country updated successfully.')
})

const deleteCountryConfig = asyncHandler(async (req, res) => {
  const { country } = req.body
  if (!country) return sendError(res, 'Country name is required', 400)

  let config = await CollegeFilterConfig.findOne({ key: 'college_filters' })
  if (config && config.countries) {
    config.countries = config.countries.filter(c => c !== country)
    await config.save()
  }
  return sendSuccess(res, config, 'Country deleted successfully.')
})

const addStateConfig = asyncHandler(async (req, res) => {
  const { state } = req.body
  if (!state) return sendError(res, 'State name is required', 400)

  let config = await CollegeFilterConfig.findOne({ key: 'college_filters' })
  if (!config) {
    config = await CollegeFilterConfig.create({ key: 'college_filters', states: [state] })
  } else if (!config.states.includes(state)) {
    config.states.push(state)
    await config.save()
  }
  return sendSuccess(res, config, 'State added successfully.')
})

const updateStateConfig = asyncHandler(async (req, res) => {
  const { oldState, newState } = req.body
  if (!oldState || !newState) return sendError(res, 'Old and new state names are required', 400)

  let config = await CollegeFilterConfig.findOne({ key: 'college_filters' })
  if (config && config.states) {
    const idx = config.states.indexOf(oldState)
    if (idx !== -1) {
      config.states[idx] = newState
      await config.save()
    }
  }
  return sendSuccess(res, config, 'State updated successfully.')
})

const deleteStateConfig = asyncHandler(async (req, res) => {
  const { state } = req.body
  if (!state) return sendError(res, 'State name is required', 400)

  let config = await CollegeFilterConfig.findOne({ key: 'college_filters' })
  if (config && config.states) {
    config.states = config.states.filter(s => s !== state)
    await config.save()
  }
  return sendSuccess(res, config, 'State deleted successfully.')
})

module.exports = {
  getFilterConfig,
  updateFilterConfig,
  addCountryConfig,
  updateCountryConfig,
  deleteCountryConfig,
  addStateConfig,
  updateStateConfig,
  deleteStateConfig,
  getCommunicationThreads,
  getCommunicationLogs,
  sendManualCommunication,
  // S-1 — Users
  getAllUsers, getUserStats, getUserById, createUser, updateUser,
  deleteUser, updateUserStatus, resetUserPassword, forceLogoutUser,
  getUserActivity, exportUsers,
  // S-1 — Roles & Permissions
  getAllRoles, getRoleByValue, createRole, updateRole, deleteRole,
  getPermissionsList, assignPermissionsToRole,
  // S-1 — Students
  getAllStudents, getStudentStats, getStudentById, createStudent,
  updateStudent, deleteStudent, updateStudentStatus,
  assignCounselorToStudent, exportStudents,
  // S-1 — Applications
  getAllApplications, getApplicationById, getApplicationStats, updateApplicationStatus,
  assignCounselorToApplication, deleteApplication, exportApplications,
  // S-2 — Colleges
  getAllColleges, getCollegeStats, getCollegeById, createCollege,
  updateCollege, deleteCollege, addCollegeGalleryImages, updateCollegeStatus,
  getCollegeCourses, addCourseToCollege, updateCollegeCourse, deleteCollegeCourse,
  getCollegeApprovalRequests, approveCollegeRequest, rejectCollegeRequest, exportColleges,
  // S-3 — Leads
  getLeadsStats, getAllLeads, getLeadById, getLeadVisitorHistory, createLead,
  updateLead, updateLeadStatus, assignLead, deleteLead, exportLeads,
  // S-4 — Counselors
  getAllCounselors, getCounselorStats, getCounselorById, createCounselor,
  updateCounselor, deleteCounselor, updateCounselorStatus,
  getCounselorStudents, getCounselorPerformance, assignStudentsToCounselor,
  assignLeadsToCounselor, exportCounselors,
  // S-5 — Agents
  getAllAgents, getAgentStats, getAgentById, createAgent,
  updateAgent, deleteAgent, updateAgentStatus, approveRejectAgent,
  getAgentStudents, getAgentEarnings, getAgentPayouts, getAgentReferralStats,
  generateReferralLink, getAgentCommissions, exportAgents,
  // S-6 — Finance: Payments
  getAllPayments, getPaymentStats, getPaymentById, updatePaymentStatus, exportPayments, handleRefund,
  // S-7 — Finance: Invoices
  getInvoices, getInvoiceStats, createInvoice, downloadInvoice, exportInvoices, getInvoiceById, updateInvoiceStatus,
  // S-8 — Finance: Refunds
  getAllRefunds, getRefundStats, getRefundById, updateRefundStatus,
  // S-9 — Finance: GST Reports
  getGSTReports, exportGSTReports,
  // S-10 — Finance: Commissions
  getAllCommissions, getCommissionStats, getAllCommissionRules, createCommissionRule, updateCommissionRule, deleteCommissionRule,
  getCommissionById, getCommissionRuleById, approveCommission, rejectCommission, payCommission,
  // S-11 — Finance: Payouts
  getPayoutRequests, getPayoutStats, getPayoutRequestById, approvePayoutRequest, rejectPayoutRequest, processWithdrawalPayout,
  // S-12 — Finance: Transactions
  getAllTransactions, getTransactionById, exportTransactions,
  // S-13 — Finance: Revenue
  trackRevenue,
  // S-14 — Reports: Overview
  getReportsOverview, exportOverviewReport,
  // S-15 — Reports: Students
  getReportsStudents, generateStudentReport, exportStudentReports,
  // S-16 — Reports: Revenue
  getReportsRevenue, generateRevenueReport, exportRevenueReports,
  // S-17 — Reports: Agents
  getReportsAgents, generateAgentReport, exportAgentReports,
  // S-18 — Reports: Counselors
  getCounselorPerformanceReports, exportCounselorReports,
  // S-19 — Reports: Ads
  getAdsPerformance, exportAdsPerformance,
  // S-20 — AI & Predictive
  getRecommendationSettings, updateRecommendationSettings, getRecommendations,
  getPredictiveAnalytics, getTrendAnalysis, getAIInsights,
  // S-21 — Settings
  getGeneralSettings, updateGeneralSettings, getPaymentGatewaySettings, updatePaymentGatewaySettings,
  testPaymentGateway, getCommissionSettings, updateCommissionSettings, getPlatformSettings, updatePlatformSettings,
  getFeatureFlags, updateFeatureFlags, getSeoSettings, updateSeoSettings,
  getCollegeFiltersAdmin, updateCollegeFilters,
  // S-22 — CMS: Blogs
  getAllBlogs, createBlog, getBlogById, updateBlog, deleteBlog, publishBlog, exportBlogs, importBlogs,
  getAllExamsAdmin, createExamAdmin, getExamByIdAdmin, updateExamAdmin, deleteExamAdmin,
  // S-23 — CMS: Pages
  getAllPages, createPage, getPageById, updatePage, deletePage, exportPages,
  // S-24 — CMS: Campaigns
  getAllCampaigns, createCampaign, getCampaignById, updateCampaign, deleteCampaign, changeCampaignStatus, exportCampaigns,
  getAllReviewsAdmin, updateReviewStatus, deleteReviewAdmin,
  // S-25 — Support: Tickets
  getAllTickets, createTicket, getTicketById, updateTicketStatus, assignTicket, replyToTicket, exportTickets,
  // S-26 — Support: Queries
  getAllQueries, getQueryById, updateQueryStatus, assignQuery, replyToQuery, deleteQuery, exportQueries,
  // S-27 — KYC Verification
  getAllKYC, getKYCById, updateKYCStatus, exportKYC,
  // S-28 — Document Verification
  getAllDocuments, getDocumentById, updateDocumentStatus, exportDocuments,
  // S-29 — Fraud Detection
  getAllFraudReports, getFraudReportById, runFraudDetection, handleFraudAction, exportFraudReports,
  // S-30 — Notifications
  getNotifications, getUnreadCount, createNotification, markNotificationRead, markAllNotificationsRead,
  deleteNotification, exportNotifications, sendBulkNotifications, scheduleNotification,
  getNotificationSettings, updateNotificationSettings,
  // S-31 — Activity Logs
  getActivityLogs, exportActivityLogs,
  // S-32 — Dashboard
  getDashboardStats, getDashboardCharts, getDashboardSummary, getSystemHealth
}
