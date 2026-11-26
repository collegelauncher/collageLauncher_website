// src/modules/student/draft.controller.js
const draftService = require('./draft.service');
const studentService = require('./student.service');
const { sendSuccess, sendError } = require('../../common/utils/response');
const { asyncHandler } = require('../../common/utils/helpers');
const logger = require('../../config/logger');

/**
 * Create or update college application draft
 * POST /api/student/applications/draft
 * POST /api/application/draft
 */
const createOrUpdateDraft = asyncHandler(async (req, res) => {
  const items = req.body.items || req.body.collegeIds?.map(id => ({ collegeId: id, course: req.body.course || 'Bachelor of Technology' }));
  const result = await draftService.createOrUpdateDraft(req.user._id, items);
  return sendSuccess(res, result, 'Draft updated successfully.', 200);
});

/**
 * Get draft summary with populated details
 * GET /api/student/applications/draft/:id
 * GET /api/application/draft/:id
 */
const getDraftSummary = asyncHandler(async (req, res) => {
  const result = await draftService.getDraftSummary(req.user._id, req.params.id);
  return sendSuccess(res, result, 'Draft summary fetched successfully.', 200);
});

/**
 * Create Razorpay payment order (supports both draftId and applicationId)
 * POST /api/student/applications/draft/:id/payment-order
 * POST /api/payment/create-order
 */
const createPaymentOrderUnified = asyncHandler(async (req, res) => {
  const draftId = req.params.id || req.body.draftId;
  
  if (draftId) {
    const result = await draftService.createDraftPaymentOrder(req.user._id, draftId);
    return sendSuccess(res, result, 'Draft payment order created successfully.', 200);
  }
  
  // Single application payment fall back if method exists
  if (typeof studentService.createPaymentOrder === 'function') {
    const result = await studentService.createPaymentOrder(req.user._id, req.body);
    return sendSuccess(res, result, 'Payment order created.');
  }

  return sendError(res, 'draftId is required to create a payment order.', 400);
});

/**
 * Verify Razorpay payment (supports both draftId and applicationId)
 * POST /api/student/applications/draft/:id/verify-payment
 * POST /api/payment/verify
 */
const verifyPaymentUnified = asyncHandler(async (req, res) => {
  const draftId = req.params.id || req.body.draftId;
  
  if (draftId) {
    const result = await draftService.verifyDraftPayment(req.user._id, draftId, req.body);
    return sendSuccess(res, result, result.message, 200);
  }
  
  // Single application payment fall back if method exists
  if (typeof studentService.verifyPayment === 'function') {
    const result = await studentService.verifyPayment(req.user._id, req.body);
    return sendSuccess(res, result, result.message);
  }

  return sendError(res, 'draftId is required to verify payment.', 400);
});

/**
 * Submit applications from draft
 * POST /api/student/applications/draft/:id/submit
 * POST /api/application/submit
 */
const submitDraftUnified = asyncHandler(async (req, res) => {
  const draftId = req.params.id || req.body.draftId;
  
  if (!draftId) {
    return sendError(res, 'draftId is required.', 400);
  }
  
  const result = await draftService.submitDraft(req.user._id, draftId);
  return sendSuccess(res, result, result.message, 201);
});

const getActiveDraft = asyncHandler(async (req, res) => {
  const result = await draftService.getActiveDraft(req.user._id);
  return sendSuccess(res, result, 'Active draft fetched successfully.', 200);
});

module.exports = {
  createOrUpdateDraft,
  getDraftSummary,
  createPaymentOrderUnified,
  verifyPaymentUnified,
  submitDraftUnified,
  getActiveDraft
};
