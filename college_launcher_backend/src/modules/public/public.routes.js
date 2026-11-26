const express = require('express')
const router = express.Router()
const rateLimit = require('express-rate-limit')
const College = require('../../database/models/College')
const Blog = require('../../database/models/Blog')
const Query = require('../../database/models/Query')
const Lead = require('../../database/models/Lead')
const VisitorEvent = require('../../database/models/VisitorEvent')
const CollegeFilterConfig = require('../../database/models/CollegeFilterConfig')
const GeneralSettings = require('../../database/models/GeneralSettings')
const Page = require('../../database/models/Page')
const { applyPaginationAndFilter, paginatedResponse } = require('../../common/utils/pagination')
const { sendSuccess, sendError } = require('../../common/utils/response')
const { asyncHandler } = require('../../common/utils/helpers')
const mongoose = require('mongoose')
const { verifyToken, optionalAuth } = require('../../middleware/auth.middleware')
const { authorize } = require('../../middleware/rbac.middleware')
const Review = require('../../database/models/Review')
const Student = require('../../database/models/Student')
const Exam = require('../../database/models/Exam')
const emailService = require('../../shared-services/email.service')
const aiService = require('../../shared-services/ai.service')
const eventBus = require('../../events/eventBus')
// Helper function to escape special regex characters to prevent crashing on malformed input
function escapeRegex(text) {
  if (typeof text !== 'string') return ''
  return text.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&')
}

router.get('/colleges', asyncHandler(async (req, res) => {
  const baseQuery = { isDeleted: false, status: 'approved' }
  const andConditions = []

  if (req.query.search) {
    const escapedSearch = escapeRegex(req.query.search)
    andConditions.push({
      $or: [
        { name: new RegExp(escapedSearch, 'i') },
        { 'location.city': new RegExp(escapedSearch, 'i') },
        { 'location.state': new RegExp(escapedSearch, 'i') }
      ]
    })
  }

  if (req.query.studyMode) {
    const modeVal = req.query.studyMode.toLowerCase()
    if (modeVal.includes('online')) {
      andConditions.push({
        $or: [
          { 'courses.mode': 'online' },
          { 'courses.studyMode': /online/i },
          { highlights: /online/i }
        ]
      })
    } else if (modeVal.includes('distance')) {
      andConditions.push({
        $or: [
          { 'courses.mode': 'distance' },
          { 'courses.studyMode': /distance/i },
          { highlights: /distance/i }
        ]
      })
    } else if (modeVal.includes('campus')) {
      andConditions.push({
        $or: [
          { 'courses.mode': 'full_time' },
          { 'courses.studyMode': /regular|on campus/i }
        ]
      })
    } else if (modeVal.includes('international')) {
      andConditions.push({ internationalStudents: { $gt: 0 } })
    }
  }

  if (andConditions.length > 0) {
    baseQuery.$and = andConditions
  }

  if (req.query.category && req.query.category !== 'All') {
    baseQuery.category = new RegExp(escapeRegex(req.query.category), 'i')
  }

  if (req.query.city) baseQuery['location.city'] = new RegExp(escapeRegex(req.query.city), 'i')
  if (req.query.state) baseQuery['location.state'] = new RegExp(escapeRegex(req.query.state), 'i')
  if (req.query.type) baseQuery.type = req.query.type
  if (req.query.course) baseQuery['courses.name'] = new RegExp(escapeRegex(req.query.course), 'i')
  if (req.query.minFees || req.query.maxFees) {
    baseQuery['courses.fees'] = {}
    if (req.query.minFees) baseQuery['courses.fees'].$gte = parseInt(req.query.minFees)
    if (req.query.maxFees) baseQuery['courses.fees'].$lte = parseInt(req.query.maxFees)
  }
  const { filter, skip, limit, sort } = applyPaginationAndFilter(baseQuery, req.query)
  const finalSort = req.query.sortBy ? sort : { ranking: 1 }
  const [colleges, total] = await Promise.all([
    College.find(filter)
      .select('name slug logo bannerImage brochureUrl description type category location courses ranking nirfRanking placementPercentage averagePackage facilities establishedYear highlights website email phone genderAccepted totalFaculty totalStudents campusSize affiliatedUniversity accreditation approvedBy socialLinks overallRating')
      .sort(finalSort).skip(skip).limit(limit),
    College.countDocuments(filter)
  ])
  return sendSuccess(res, paginatedResponse(colleges, total, req.query.page, req.query.limit),
    'Colleges fetched.')
}))
// ■■ GET /api/public/colleges/filters & /api/public/filters — Public filters (no auth) ■■
const getFiltersHandler = asyncHandler(async (req, res) => {
  let settings = await CollegeFilterConfig.findOne({ key: 'college_filters' })
  if (!settings) {
    settings = {
      studyModes: [],
      studyModesHome: [],
      streams: [],
      courses: [],
      specializations: [],
      countries: [],
      states: [],
      stateDistricts: {},
      feePresets: [],
      feesHome: [],
      exams: [],
      instituteTypes: [],
      accreditations: []
    }
  }
  return sendSuccess(res, settings, 'Public college filters fetched.')
});
router.get('/colleges/filters', getFiltersHandler);
router.get('/filters', getFiltersHandler);

// ■■ GET /api/public/settings/general — General settings (no auth) ■■
router.get('/settings/general', asyncHandler(async (req, res) => {
  let settings = await GeneralSettings.findOne({ key: 'general' })
  if (!settings) {
    settings = await GeneralSettings.create({
      key: 'general',
      platformName: 'CollegeLauncher',
    })
  }
  return sendSuccess(res, settings, 'General settings fetched.')
}))
// ■■ GET /api/public/colleges/compare — Compare colleges (no auth) ■■
router.get('/colleges/compare', asyncHandler(async (req, res) => {
  const ids = req.query.ids ? req.query.ids.split(',').map(id => id.trim()) : []
  if (ids.length < 2) return sendError(res, 'Minimum 2 colleges required.', 400)
  if (ids.length > 4) return sendError(res, 'Maximum 4 colleges can be compared.', 400)
  for (const id of ids) {
    if (!mongoose.Types.ObjectId.isValid(id)) return sendError(res, 'Invalid college ID: ' + id, 400)
  }
  const colleges = await College.find({ _id: { $in: ids }, status: 'approved', isDeleted: false })
    .select('name slug logo bannerImage brochureUrl type location courses ranking nirfRanking placementPercentage averagePackage facilities establishedYear affiliatedUniversity website email phone accreditation')
  if (colleges.length !== ids.length) return sendError(res, 'One or more colleges not found.', 404)
  return sendSuccess(res, { colleges }, 'Comparison data ready.')
}))
// ■■ GET /api/public/colleges/:id — College detail (no auth) ■■
router.get('/colleges/:id', asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return sendError(res, 'Invalid college ID.', 400)
  }
  const college = await College.findOne({
    _id: req.params.id, status: 'approved', isDeleted: false
  }).select('-createdBy -contractStartDate -contractEndDate -billingCycle -listingFee')
  if (!college) return sendError(res, 'College not found.', 404)
  return sendSuccess(res, college, 'College fetched.')
}))

router.get('/colleges/slug/:slug', asyncHandler(async (req, res) => {
  const queryOr = [{ slug: req.params.slug }]
  if (mongoose.Types.ObjectId.isValid(req.params.slug)) {
    queryOr.push({ _id: req.params.slug })
  }
  const nameRegex = new RegExp('^' + req.params.slug.replace(/-/g, '[-\\s]*') + '$', 'i')
  queryOr.push({ name: nameRegex })

  const college = await College.findOne({
    $or: queryOr,
    status: 'approved',
    isDeleted: false
  }).select('-createdBy -contractStartDate -contractEndDate -billingCycle -listingFee')
  if (!college) return sendError(res, 'College not found.', 404)
  return sendSuccess(res, college, 'College fetched by slug.')
}))
// ■■ GET /api/public/blogs — Published blogs (no auth) ■■
router.get('/blogs', asyncHandler(async (req, res) => {
  const baseQuery = { status: 'published', isDeleted: false }
  if (req.query.category) baseQuery.category = req.query.category
  if (req.query.search) {
    const escapedSearch = escapeRegex(req.query.search)
    baseQuery.$or = [
      { title: new RegExp(escapedSearch, 'i') },
      { tags: { $in: [new RegExp(escapedSearch, 'i')] } }
    ]
  }
  const { filter, skip, limit, sort } = applyPaginationAndFilter(baseQuery, req.query)
  const [blogs, total] = await Promise.all([
    Blog.find(filter).select('title slug excerpt featuredImage category tags author publishedAt views')
      .populate('author', 'name').sort({ publishedAt: -1 }).skip(skip).limit(limit),
    Blog.countDocuments(filter)
  ])
  return sendSuccess(res, paginatedResponse(blogs, total, req.query.page, req.query.limit), 'Blogs fetched.')
}))
// ■■ GET /api/public/blogs/:slug ■■
router.get('/blogs/:slug', asyncHandler(async (req, res) => {
  const blog = await Blog.findOne({ slug: req.params.slug, status: 'published', isDeleted: false })
    .populate('author', 'name avatar')
  if (!blog) return sendError(res, 'Blog not found.', 404)
  // Increment view count (non-blocking)
  Blog.findByIdAndUpdate(blog._id, { $inc: { views: 1 } }).catch(() => { })
  return sendSuccess(res, blog, 'Blog fetched.')
}))
// ■■ POST /api/public/query — Contact form (no auth) ■■
router.post('/query', asyncHandler(async (req, res) => {
  const { name, email, phone, subject, message, category = 'other' } = req.body
  if (!name || !email || !message) {
    return sendError(res, 'Name, email, and message are required.', 400)
  }
  const query = await Query.create({ name, email, phone, subject, message, category, status: 'open' })

  try {
    await emailService.sendContactQueryEmail({ name, email, phone, subject, message, category })
  } catch (emailErr) {
    console.error('Contact query email notification failed:', emailErr)
  }

  return sendSuccess(res, { queryId: query._id }, 'Query submitted. We will get back to you soon.',
    201)
}))
// ■■ GET /api/public/health ■■
router.get('/health', (req, res) => {
  return sendSuccess(res, { status: 'ok', timestamp: new Date(), uptime: process.uptime() }, 'API is healthy.')
})

// Strict rate limiter for AI Chat endpoint to prevent cost abuse
const chatLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // Max 10 messages per minute per IP
  message: {
    success: false,
    message: "You are sending messages too fast. Please wait a minute before trying again."
  }
})

// ■■ POST /api/public/chat — AI Chatbot ■■
router.post('/chat', chatLimiter, asyncHandler(async (req, res) => {
  const { message } = req.body;
  if (!message) {
    return sendError(res, 'Message is required.', 400);
  }
  const response = await aiService.generateChatResponse(message);
  return sendSuccess(res, response, 'Chat response generated successfully.');
}))

// ■■ POST /api/public/leads — Website lead capture form (no auth) ■■
router.post('/leads', optionalAuth, asyncHandler(async (req, res) => {
  let { name, email, phone, source, message, courseInterest, collegeInterest, collegeName, courseName, location, budget, preferredCountry, course, intake, qualification, leadType, percentage, income, scholarship, country, visitorId } = req.body

  if (source === 'newsletter') {
    if (!name) name = 'Newsletter Subscriber';
    if (!phone) phone = '0000000000';
  }

  if (!name || !email || !phone) {
    return sendError(res, 'Name, email, and phone are required.', 400)
  }
  // Basic email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email)) {
    return sendError(res, 'Please provide a valid email address.', 400)
  }

  const leadData = {
    name,
    email,
    phone,
    source: source || 'website',
    message: message || '',
    courseInterest: courseInterest || '',
    collegeInterest: collegeInterest || [],
    collegeName: collegeName || '',
    courseName: courseName || '',
    location,
    budget,
    status: 'new',
    preferredCountry,
    course,
    intake,
    qualification,
    leadType,
    percentage,
    income,
    scholarship,
    country,
    visitorId,
  }

  if (req.user) {
    leadData.userId = req.user._id;
  }

  // Deduplication check
  let lead = await Lead.findOne({ $or: [{ email }, { phone }] });
  
  if (lead) {
    // Lead exists, append note instead of creating a new one
    lead.notes.push({
      note: `Re-submitted enquiry for ${courseName || courseInterest} at ${collegeName || (collegeInterest && collegeInterest[0]) || 'General'}. Source: ${source}`,
      addedAt: new Date()
    });
    // Update preferences if they provided new ones
    if (courseName && !lead.courseName) lead.courseName = courseName;
    if (collegeName && !lead.collegeName) lead.collegeName = collegeName;
    await lead.save();
    
    eventBus.emit('lead.updated', lead);
  } else {
    lead = await Lead.create(leadData);
    eventBus.emit('lead.created', lead);
  }

  // Link any existing VisitorEvents to this lead
  if (visitorId && typeof visitorId === 'string' && /^v_[a-z0-9]+_\d+$/.test(visitorId)) {
    try {
      const visitorTrackingService = require('../../services/visitorTrackingService');
      await visitorTrackingService.mergeVisitorHistoryWithLead(visitorId, lead._id);
    } catch (err) {
      console.error('Failed to merge visitor history with lead:', err);
    }
  }

  // Auto-Assign Lead to Counselor
  try {
    const { assignLeadToCounselor } = require('../../services/assignmentService');
    await assignLeadToCounselor(lead._id);
  } catch (err) {
    console.error('Failed to auto-assign lead:', err);
  }

  // Non-blocking Zoho CRM Lead Sync
  try {
    const zohoService = require('../../services/zohoService');
    zohoService.syncLeadToZoho(lead).catch(err => {
      console.error('Non-blocking Zoho Lead sync error:', err.message);
    });
  } catch (zohoErr) {
    console.error('Failed to trigger Zoho lead sync:', zohoErr);
  }

  try {
    await emailService.sendLeadThankYouEmail({
      name,
      email,
      collegeName: collegeInterest && collegeInterest.length > 0 ? collegeInterest[0] : 'CollegeLauncher',
      courseName: courseInterest || course || 'your selected program'
    })
  } catch (emailErr) {
    console.error('Lead thank you email failed:', emailErr)
  }

  return sendSuccess(res, { leadId: lead._id }, 'Thank you! We will contact you soon.', 201)
}))

// ■■ POST /api/public/colleges/:id/reviews — Add review (auth required, student only) ■■
router.post('/colleges/:id/reviews', verifyToken, authorize('student'), asyncHandler(async (req, res) => {
  const collegeId = req.params.id;
  const { rating, comment } = req.body;
  const userId = req.user._id;

  if (!mongoose.Types.ObjectId.isValid(collegeId)) {
    return sendError(res, 'Invalid college ID.', 400);
  }

  if (rating === undefined || rating < 1 || rating > 5) {
    return sendError(res, 'Rating must be between 1 and 5.', 400);
  }

  if (!comment || typeof comment !== 'string' || comment.trim() === '') {
    return sendError(res, 'Comment is required.', 400);
  }

  // Find Student profile
  const student = await Student.findOne({ userId }).populate('userId', 'name');
  if (!student) {
    return sendError(res, 'Student profile not found. Please complete your profile first.', 404);
  }

  const college = await College.findOne({ _id: collegeId, isDeleted: false });
  if (!college) {
    return sendError(res, 'College not found.', 404);
  }

  // Check if student has already reviewed this college
  const existingReview = await Review.findOne({ studentId: student._id, collegeId });
  if (existingReview) {
    return sendError(res, 'You have already reviewed this college.', 400);
  }

  // Create Review
  const review = await Review.create({
    studentId: student._id,
    collegeId,
    rating,
    comment
  });

  // Push to college's reviews sub-document
  college.reviews.push({
    reviewerName: student.userId.name,
    rating: rating,
    comment: comment,
    isVerified: true,
    date: new Date()
  });

  // Recalculate college overallRating
  const totalReviews = college.reviews.length;
  const sumRatings = college.reviews.reduce((sum, r) => sum + r.rating, 0);
  college.overallRating = Math.round((sumRatings / totalReviews) * 10) / 10;

  await college.save();

  return sendSuccess(res, review, 'Review added successfully.', 201);
}));

// ■■ GET /api/public/exams — Fetch exams with optional filtering & search (no auth) ■■
router.get('/exams', asyncHandler(async (req, res) => {
  const baseQuery = { isDeleted: false }

  if (req.query.category && req.query.category !== 'All') {
    baseQuery.category = req.query.category.toLowerCase()
  }
  if (req.query.examLevel && req.query.examLevel !== 'All') {
    baseQuery.examLevel = req.query.examLevel
  }
  if (req.query.search) {
    const escapedSearch = escapeRegex(req.query.search)
    baseQuery.$or = [
      { name: new RegExp(escapedSearch, 'i') },
      { fullName: new RegExp(escapedSearch, 'i') },
      { conductingBody: new RegExp(escapedSearch, 'i') }
    ]
  }

  const { filter, skip, limit, sort } = applyPaginationAndFilter(baseQuery, req.query)
  const finalSort = req.query.sortBy ? sort : { rating: -1, name: 1 }

  const [exams, total] = await Promise.all([
    Exam.find(filter).sort(finalSort).skip(skip).limit(limit),
    Exam.countDocuments(filter)
  ])

  return sendSuccess(res, paginatedResponse(exams, total, req.query.page, req.query.limit), 'Exams fetched.')
}))

// ■■ GET /api/public/exams/:slug — Fetch a single exam by slug (no auth) ■■
router.get('/exams/:slug', asyncHandler(async (req, res) => {
  const exam = await Exam.findOne({ slug: req.params.slug.toLowerCase(), isDeleted: false })
  if (!exam) {
    return sendError(res, 'Exam not found.', 404)
  }
  return sendSuccess(res, exam, 'Exam details fetched.')
}))

// ■■ GET /api/public/pages — Fetch all published pages (no auth) ■■
router.get('/pages', asyncHandler(async (req, res) => {
  const pages = await Page.find({ status: 'published', isDeleted: false }).select('title slug')
  return sendSuccess(res, pages, 'Pages fetched.')
}))

// ■■ GET /api/public/pages/:slug — Fetch a single published page by slug (no auth) ■■
router.get('/pages/:slug', asyncHandler(async (req, res) => {
  const page = await Page.findOne({ slug: req.params.slug.toLowerCase(), status: 'published', isDeleted: false })
  if (!page) {
    return sendError(res, 'Page not found.', 404)
  }
  return sendSuccess(res, page, 'Page details fetched.')
}))

module.exports = router
