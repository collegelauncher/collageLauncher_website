// src/modules/public/public.controller.js
const { asyncHandler } = require('../../common/utils/helpers');
const { sendSuccess, sendError } = require('../../common/utils/response');
const { applyPaginationAndFilter, paginatedResponse } = require('../../common/utils/pagination');
const {
  getPublicColleges,
  getPublicCollegeById,
  getCollegeStats
} = require('./public.service');
const Lead = require('../../database/models/Lead');
const emailService = require('../../shared-services/email.service');

/**
 * @desc    Get all colleges (public)
 * @route   GET /api/public/colleges
 * @access  Public
 */
const getColleges = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  const filters = {};
  
  // Add filters
  if (req.query.name) filters.name = req.query.name;
  if (req.query.city) filters.city = req.query.city;
  if (req.query.state) filters.state = req.query.state;
  
  const { colleges, total } = await getPublicColleges(page, limit, filters);
  
  const pagination = paginatedResponse(colleges, total, page, limit);
  
  sendSuccess(res, {
    message: 'Colleges retrieved successfully',
    data: colleges,
    pagination
  });
});

/**
 * @desc    Get college by ID (public)
 * @route   GET /api/public/colleges/:id
 * @access  Public
 */
const getCollegeById = asyncHandler(async (req, res) => {
  const college = await getPublicCollegeById(req.params.id);
  
  sendSuccess(res, {
    message: 'College retrieved successfully',
    data: college
  });
});

/**
 * @desc    Get college stats (public)
 * @route   GET /api/college/stats
 * @access  Public
 */
const getCollegeStatsController = asyncHandler(async (req, res) => {
  const stats = await getCollegeStats();
  
  sendSuccess(res, {
    message: 'College stats retrieved successfully',
    data: stats
  });
});

/**
 * @desc    Create a new lead (public - from website forms)
 * @route   POST /api/public/leads
 * @access  Public
 */
const createLead = asyncHandler(async (req, res) => {
  const { name, email, phone, source = 'website', collegeInterest, courseInterest, collegeName, courseName, message } = req.body;
  
  if (!name || !phone) {
    return sendError(res, {
      message: 'Name and phone are required',
      statusCode: 400
    });
  }

  const lead = await Lead.create({
    name,
    email,
    phone,
    source,
    collegeInterest,
    courseInterest,
    collegeName,
    courseName,
    notes: message ? [{ text: message }] : []
  });

  if (email) {
    // Fire and forget email notification to lead
    emailService.sendLeadThankYouEmail({ name, email, collegeName, courseName }).catch(err => {
      console.error("Error sending lead thank you email:", err.message);
    });
  }

  // Instant Admin Email Notification to Admin Gmail ID
  emailService.sendAdminNewLeadNotification({ name, email, phone, source, collegeName, courseName, courseInterest, message }).catch(err => {
    console.error("Error sending admin lead notification email:", err.message);
  });

  // Non-blocking Zoho CRM Lead Sync
  try {
    const zohoService = require('../../services/zohoService');
    zohoService.syncLeadToZoho(lead).catch(err => {
      console.error('Non-blocking Zoho Lead sync error:', err.message);
    });
  } catch (zohoErr) {
    console.error('Failed to trigger Zoho lead sync:', zohoErr);
  }

  sendSuccess(res, {
    message: 'Lead created successfully',
    data: lead,
    statusCode: 201
  });
});

module.exports = {
  getColleges,
  getCollegeById,
  getCollegeStats: getCollegeStatsController,
  createLead
};