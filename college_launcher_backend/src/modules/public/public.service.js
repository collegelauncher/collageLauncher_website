// src/modules/public/public.service.js
const mongoose = require('mongoose');
const { sendError } = require('../../common/utils/response');
const College = mongoose.model('College');
const { COURSE_TYPES } = require('../../config/constants');

/**
 * Get all colleges (public view - limited fields)
 */
const getPublicColleges = async (page = 1, limit = 10, filters = {}) => {
  // Build query - only show verified colleges
  const query = { 
    isDeleted: false, 
    isVerified: true,
    type: { $nin: ['public', 'Public', 'government', 'Government'] },
    name: { $not: /(IIT|NIT|Indian Institute of Technology|National Institute of Technology)/i }
  };

  // Add filters
  if (filters.name) {
    query.name = { $regex: filters.name, $options: 'i' };
  }
  if (filters.city) {
    query.city = { $regex: filters.city, $options: 'i' };
  }
  if (filters.state) {
    query.state = { $regex: filters.state, $options: 'i' };
  }
  if (filters.courseType) {
    // This would require joining with Student model, but for simplicity
    // we'll skip this in the public service and handle it differently if needed
  }

  // Execute query with pagination - select only public fields
  const colleges = await College.find(query, {
    name: 1,
    code: 1,
    address: 1,
    city: 1,
    state: 1,
    country: 1,
    pincode: 1,
    phone: 1,
    email: 1,
    website: 1,
    establishedYear: 1,
    createdAt: 1
  })
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .lean();

  const total = await College.countDocuments(query);

  return { colleges, total };
};

/**
 * Get college by ID (public view - limited fields)
 */
const getPublicCollegeById = async (collegeId) => {
  if (!mongoose.Types.ObjectId.isValid(collegeId)) {
    throw new Error('Invalid college ID');
  }

  const college = await College.findOne(
    { _id: collegeId, isDeleted: false, isVerified: true },
    {
      name: 1,
      code: 1,
      address: 1,
      city: 1,
      state: 1,
      country: 1,
      pincode: 1,
      phone: 1,
      email: 1,
      website: 1,
      establishedYear: 1,
      createdAt: 1
    }
  ).lean();

  if (!college) {
    throw new Error('College not found or not verified');
  }

  return college;
};

/**
 * Get college stats (public)
 */
const getCollegeStats = async () => {
  const [total, verified] = await Promise.all([
    College.countDocuments({ isDeleted: false }),
    College.countDocuments({ isDeleted: false, isVerified: true })
  ]);
  
  return { total, verified };
};

module.exports = {
  getPublicColleges,
  getPublicCollegeById,
  getCollegeStats
};