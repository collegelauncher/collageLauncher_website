const collegeService = require('./college.service')
const { sendSuccess, sendError } = require('../../common/utils/response')
const { asyncHandler } = require('../../common/utils/helpers')

// ■■ SETUP (Pehli Baar College Profile Banana) ■■■■■■■■■■■■■■
const setupProfile = asyncHandler(async (req, res) => {
    const result = await collegeService.setupCollegeProfile(req.user._id, req.body)
    return sendSuccess(res, result, result.message, 201)
})

// ■■ PROFILE ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
const getProfile = asyncHandler(async (req, res) => {
    // req.college middleware se aata hai — extra DB call nahi hoti
    const result = await collegeService.getMyProfile(req.user._id, req.college)
    return sendSuccess(res, result, 'College profile fetched successfully.')
})
const updateProfile = asyncHandler(async (req, res) => {
    const result = await collegeService.updateMyProfile(req.user._id, req.body, req.college)
    return sendSuccess(res, result, 'College profile updated successfully.')
})
const uploadLogo = asyncHandler(async (req, res) => {
    if (!req.fileUrl) return sendError(res, 'No file uploaded.', 400)
    const result = await collegeService.uploadLogo(req.user._id, req.fileUrl)
    return sendSuccess(res, result, result.message)
})
const uploadBanner = asyncHandler(async (req, res) => {
    if (!req.fileUrl) return sendError(res, 'No file uploaded.', 400)
    const result = await collegeService.uploadBanner(req.user._id, req.fileUrl)
    return sendSuccess(res, result, result.message)
})

// ■■ COURSES ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
const getMyCourses = asyncHandler(async (req, res) => {
    const result = await collegeService.getMyCourses(req.user._id, req.college)
    return sendSuccess(res, result, 'Courses fetched successfully.')
})
const addCourse = asyncHandler(async (req, res) => {
    const result = await collegeService.addCourse(req.user._id, req.body, req.college)
    return sendSuccess(res, result, result.message, 201)
})
const updateCourse = asyncHandler(async (req, res) => {
    const result = await collegeService.updateCourse(req.user._id, req.params.index, req.body, req.college)
    return sendSuccess(res, result, result.message)
})
const deleteCourse = asyncHandler(async (req, res) => {
    const result = await collegeService.deleteCourse(req.user._id, req.params.index, req.college)
    return sendSuccess(res, result, result.message)
})

// ■■ APPLICATIONS ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
const getApplications = asyncHandler(async (req, res) => {
    const result = await collegeService.getIncomingApplications(req.user._id, req.query, req.college)
    return sendSuccess(res, result, 'Applications fetched successfully.')
})
const getApplicationStats = asyncHandler(async (req, res) => {
    const result = await collegeService.getApplicationStats(req.user._id, req.college)
    return sendSuccess(res, result, 'Application stats fetched.')
})
const getApplicationById = asyncHandler(async (req, res) => {
    const result = await collegeService.getApplicationDetail(req.user._id, req.params.id, req.college)
    return sendSuccess(res, result, 'Application fetched successfully.')
})
const makeDecision = asyncHandler(async (req, res) => {
    const { status, remarks } = req.body
    if (!status) return sendError(res, 'Status is required.', 400)
    const result = await collegeService.updateApplicationDecision(
        req.user._id, req.params.id, status, remarks, req.college
    )
    return sendSuccess(res, result, `Application ${status} successfully.`)
})

// ■■ LEADS ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
const getLeadDashboard = asyncHandler(async (req, res) => {
    const result = await collegeService.getLeadDashboard(req.user._id, req.query, req.college)
    return sendSuccess(res, result, 'Lead dashboard fetched.')
})
const getLeadStats = asyncHandler(async (req, res) => {
    const result = await collegeService.getLeadStats(req.user._id, req.college)
    return sendSuccess(res, result, 'Lead stats fetched.')
})

// ■■ INVOICES ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
const getInvoices = asyncHandler(async (req, res) => {
    const result = await collegeService.getMyInvoices(req.user._id, req.query)
    return sendSuccess(res, result, 'Invoices fetched successfully.')
})
const downloadInvoice = asyncHandler(async (req, res) => {
    const result = await collegeService.downloadInvoice(req.user._id, req.params.id)
    return sendSuccess(res, result, 'Download URL generated.')
})

// ■■ CONTRACT ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
const getContract = asyncHandler(async (req, res) => {
    const result = await collegeService.getMyContract(req.user._id, req.college)
    return sendSuccess(res, result, 'Contract details fetched.')
})

// ■■ COMMUNICATION ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
const sendBulkEmail = asyncHandler(async (req, res) => {
    const result = await collegeService.sendBulkEmail(req.user._id, req.body, req.college)
    return sendSuccess(res, result, result.message)
})
const sendBulkWhatsApp = asyncHandler(async (req, res) => {
    const result = await collegeService.sendBulkWhatsApp(req.user._id, req.body, req.college)
    return sendSuccess(res, result, result.message)
})

// ■■ DASHBOARD ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
const getDashboard = asyncHandler(async (req, res) => {
    const result = await collegeService.getMyDashboard(req.user._id, req.college)
    return sendSuccess(res, result, 'Dashboard loaded successfully.')
})

// ■■ NOTIFICATIONS ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
const getNotifications = asyncHandler(async (req, res) => {
    const result = await collegeService.getMyNotifications(req.user._id, req.query)
    return sendSuccess(res, result, 'Notifications fetched successfully.')
})
const markNotifRead = asyncHandler(async (req, res) => {
    const result = await collegeService.markNotificationRead(req.user._id, req.params.id)
    return sendSuccess(res, result, 'Notification marked as read.')
})
const markAllNotifsRead = asyncHandler(async (req, res) => {
    const result = await collegeService.markAllNotificationsRead(req.user._id)
    return sendSuccess(res, result, result.message)
})
const getMyCollegesList = asyncHandler(async (req, res) => {
    const result = await collegeService.getMyCollegesList(req.user._id)
    return sendSuccess(res, result, 'Colleges fetched successfully.')
})
const updateProfileById = asyncHandler(async (req, res) => {
    const result = await collegeService.updateProfileById(req.user._id, req.params.id, req.body)
    return sendSuccess(res, result, 'College profile updated successfully.')
})
const deleteCollegeProfile = asyncHandler(async (req, res) => {
    const result = await collegeService.deleteCollegeProfile(req.user._id, req.params.id)
    return sendSuccess(res, result, 'College profile deleted successfully.')
})

const saveDraft = asyncHandler(async (req, res) => {
    const { collegeId, formData } = req.body
    const result = await collegeService.saveCollegeDraft(req.user._id, collegeId, formData)
    return sendSuccess(res, result, 'Draft saved successfully.')
})

const getDraft = asyncHandler(async (req, res) => {
    const { collegeId } = req.query
    const result = await collegeService.getCollegeDraft(req.user._id, collegeId)
    return sendSuccess(res, result, 'Draft fetched successfully.')
})

const deleteDraft = asyncHandler(async (req, res) => {
    const { collegeId } = req.query
    const result = await collegeService.deleteCollegeDraft(req.user._id, collegeId)
    return sendSuccess(res, result, 'Draft deleted successfully.')
})

module.exports = {
    setupProfile,
    getProfile, updateProfile, uploadLogo, uploadBanner,
    getMyCourses, addCourse, updateCourse, deleteCourse,
    getApplications, getApplicationStats, getApplicationById, makeDecision,
    getLeadDashboard, getLeadStats,
    getInvoices, downloadInvoice,
    getContract,
    sendBulkEmail, sendBulkWhatsApp,
    getDashboard,
    getNotifications, markNotifRead, markAllNotifsRead,
    getMyCollegesList, updateProfileById, deleteCollegeProfile,
    saveDraft, getDraft, deleteDraft
}