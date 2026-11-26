// src/modules/student/student.controller.js
const studentService = require('./student.service');
const { sendSuccess, sendError } = require('../../common/utils/response');
const { asyncHandler } = require('../../common/utils/helpers');

// ■■ PROFILE ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
const getProfile = asyncHandler(async (req, res) => {
   const result = await studentService.getMyProfile(req.user._id);
   return sendSuccess(res, result, 'Profile fetched successfully.');
 });

 const getAcademicProfile = asyncHandler(async (req, res) => {
   const result = await studentService.getMyAcademicProfile(req.user._id);
   return sendSuccess(res, result, 'Academic profile fetched successfully.');
 });

 const updateAcademicProfile = asyncHandler(async (req, res) => {
   const result = await studentService.updateMyAcademicProfile(req.user._id, req.body);
   return sendSuccess(res, result, 'Academic profile updated successfully.');
 });

 const updateProfile = asyncHandler(async (req, res) => {
  const result = await studentService.updateMyProfile(req.user._id, req.body);
  return sendSuccess(res, result, 'Profile updated successfully.');
});

const updateAvatar = asyncHandler(async (req, res) => {
   if (!req.fileUrl) return sendError(res, 'No file uploaded.', 400);
   const result = await studentService.updateAvatar(req.user._id, req.fileUrl);
   return sendSuccess(res, result, 'Avatar updated successfully.');
});

// ■■ COLLEGE SEARCH ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
const searchColleges = asyncHandler(async (req, res) => {
  const result = await studentService.searchColleges(req.query);
  return sendSuccess(res, result, 'Colleges fetched successfully.');
});

const getCollegeDetail = asyncHandler(async (req, res) => {
  const result = await studentService.getCollegeDetail(req.params.id);
  return sendSuccess(res, result, 'College fetched successfully.');
});

const compareColleges = asyncHandler(async (req, res) => {
   const ids = typeof req.query.ids === 'string' ? req.query.ids.split(',') : req.query.ids;
   const result = await studentService.compareColleges(ids);
   return sendSuccess(res, result, 'College comparison ready.');
 });

const getAIRecommendations = asyncHandler(async (req, res) => {
  const result = await studentService.getAIRecommendations(req.user._id);
  return sendSuccess(res, result, 'AI recommendations generated.');
});

// ■■ APPLICATIONS ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
const applyToCollege = asyncHandler(async (req, res) => {
  const result = await studentService.applyToCollege(req.user._id, req.body);
  return sendSuccess(res, result, 'Application submitted successfully.', 201);
});

const getMyApplications = asyncHandler(async (req, res) => {
  const result = await studentService.getMyApplications(req.user._id, req.query);
  return sendSuccess(res, result, 'Applications fetched successfully.');
});

const getMyApplicationById = asyncHandler(async (req, res) => {
  const result = await studentService.getMyApplicationById(req.user._id, req.params.id);
  return sendSuccess(res, result, 'Application fetched successfully.');
});

const withdrawApplication = asyncHandler(async (req, res) => {
  const result = await studentService.withdrawApplication(req.user._id, req.params.id);
  return sendSuccess(res, result, result.message);
});

const uploadDocument = asyncHandler(async (req, res) => {
  if (!req.fileUrl) return sendError(res, 'File upload failed.', 400);
  const result = await studentService.uploadDocument(req.user._id, req.params.id, {
    type: req.body.type,
    name: req.body.name || req.file?.originalname,
    fileUrl: req.fileUrl,
    fileSize: req.file?.size,
    mimeType: req.file?.mimetype,
  });
  return sendSuccess(res, result, 'Document uploaded successfully.', 201);
});

const uploadProfileDocument = asyncHandler(async (req, res) => {
  if (!req.fileUrl) return sendError(res, 'File upload failed.', 400);
  const result = await studentService.uploadDocument(req.user._id, null, {
    type: req.body.type,
    name: req.body.name || req.file?.originalname,
    fileUrl: req.fileUrl,
    fileSize: req.file?.size,
    mimeType: req.file?.mimetype,
  });
  return sendSuccess(res, result, 'Document uploaded successfully.', 201);
});

const getMyDocuments = asyncHandler(async (req, res) => {
  const result = await studentService.getMyDocuments(req.user._id, req.query);
  return sendSuccess(res, result, 'Documents fetched successfully.');
});

// ■■ PAYMENTS ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
const createPaymentOrder = asyncHandler(async (req, res) => {
  const result = await studentService.createPaymentOrder(req.user._id, req.body);
  return sendSuccess(res, result, 'Payment order created.');
});

const verifyPayment = asyncHandler(async (req, res) => {
  const result = await studentService.verifyPayment(req.user._id, req.body);
  return sendSuccess(res, result, result.message);
});

const getMyPayments = asyncHandler(async (req, res) => {
  const result = await studentService.getMyPayments(req.user._id, req.query);
  return sendSuccess(res, result, 'Payments fetched successfully.');
});

// ■■ COUNSELING ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
const getAvailableCounselors = asyncHandler(async (req, res) => {
  const result = await studentService.getAvailableCounselors(req.query);
  return sendSuccess(res, result, 'Counselors fetched successfully.');
});

const bookCounseling = asyncHandler(async (req, res) => {
  const result = await studentService.bookCounseling(req.user._id, req.body);
  return sendSuccess(res, result, result.message, 201);
});

// ■■ KYC ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
const getMyKYC = asyncHandler(async (req, res) => {
  const result = await studentService.getMyKYC(req.user._id);
  return sendSuccess(res, result, 'KYC status fetched.');
});

const submitKYC = asyncHandler(async (req, res) => {
  let documents = []

  // 1. Files uploaded via field-based upload middleware
  if (req.uploadedFiles) {
    if (req.uploadedFiles.panCard && req.uploadedFiles.panCard.length > 0) {
      documents.push({
        type: 'pan',
        documentUrl: req.uploadedFiles.panCard[0].url,
        documentNumber: req.body.panNumber || ''
      })
    }
    if (req.uploadedFiles.aadhaarCard && req.uploadedFiles.aadhaarCard.length > 0) {
      documents.push({
        type: 'aadhaar',
        documentUrl: req.uploadedFiles.aadhaarCard[0].url,
        documentNumber: req.body.aadhaarNumber || ''
      })
    }
  }

  // 2. Legacy / test array of documents fallback
  if (documents.length === 0) {
    if (req.fileUrls && req.fileUrls.length > 0) {
      const types = Array.isArray(req.body.type) ? req.body.type : [req.body.type]
      documents = req.fileUrls.map((url, i) => ({
        type: types[i] || 'other',
        documentUrl: url,
        documentNumber: req.body.documentNumber || ''
      }))
    } else if (req.body.documents) {
      documents = Array.isArray(req.body.documents) ? req.body.documents : [req.body.documents]
    }
  }

  if (documents.length === 0) return sendError(res, 'No documents provided.', 400)
  const result = await studentService.submitKYC(req.user._id, documents)
  return sendSuccess(res, result, result.message, 201)
})

// ■■ TICKETS ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
const createTicket = asyncHandler(async (req, res) => {
  const result = await studentService.createTicket(req.user._id, req.body);
  return sendSuccess(res, result, 'Ticket created successfully.', 201);
});

const getMyTickets = asyncHandler(async (req, res) => {
  const result = await studentService.getMyTickets(req.user._id, req.query);
  return sendSuccess(res, result, 'Tickets fetched successfully.');
});

const getMyTicketById = asyncHandler(async (req, res) => {
  const result = await studentService.getMyTicketById(req.user._id, req.params.id);
  return sendSuccess(res, result, 'Ticket fetched successfully.');
});

const replyToTicket = asyncHandler(async (req, res) => {
  const result = await studentService.replyToTicket(req.user._id, req.params.id, req.body.message);
  return sendSuccess(res, result, 'Reply added successfully.');
});

// ■■ NOTIFICATIONS ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
const getMyNotifications = asyncHandler(async (req, res) => {
  const result = await studentService.getMyNotifications(req.user._id, req.query);
  return sendSuccess(res, result, 'Notifications fetched successfully.');
});

const markNotificationRead = asyncHandler(async (req, res) => {
  const result = await studentService.markNotificationRead(req.user._id, req.params.id);
  return sendSuccess(res, result, 'Notification marked as read.');
});

const markAllNotificationsRead = asyncHandler(async (req, res) => {
  const result = await studentService.markAllNotificationsRead(req.user._id);
  return sendSuccess(res, result, result.message);
});

// ■■ DASHBOARD ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
const getDashboard = asyncHandler(async (req, res) => {
  const result = await studentService.getMyDashboard(req.user._id);
  return sendSuccess(res, result, 'Dashboard loaded successfully.');
});

module.exports = {
   getProfile, updateProfile, updateAvatar,
   getAcademicProfile, updateAcademicProfile,
   searchColleges, getCollegeDetail, compareColleges, getAIRecommendations,
  applyToCollege, getMyApplications, getMyApplicationById, withdrawApplication,
  uploadDocument, uploadProfileDocument, getMyDocuments,
  createPaymentOrder, verifyPayment, getMyPayments,
  getAvailableCounselors, bookCounseling,
  getMyKYC, submitKYC,
  createTicket, getMyTickets, getMyTicketById, replyToTicket,
  getMyNotifications, markNotificationRead, markAllNotificationsRead,
  getDashboard,
};
