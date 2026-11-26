const jwt = require('jsonwebtoken')
const User = require('../database/models/User')
const TokenBlacklist = require('../database/models/TokenBlacklist')
const { sendError } = require('../common/utils/response')
const { JWT_SECRET } = require('../config/env')

const verifyToken = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.startsWith('Bearer ')
      ? req.headers.authorization.split(' ')[1]
      : null

    if (!token) {
      return sendError(res, 'Access token required', 401)
    }

    let decoded
    try {
      decoded = jwt.verify(token, JWT_SECRET)
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return sendError(res, 'Token has expired. Please login again.', 401)
      }
      return sendError(res, 'Invalid token.', 401)
    }

    const blacklisted = await TokenBlacklist.findOne({ token })
    if (blacklisted) {
      return sendError(res, 'Token has been revoked. Please login again.', 401)
    }

    const user = await User.findById(decoded.id)
      .select('-password -refreshToken -refreshTokenExpires')

    if (!user) {
      return sendError(res, 'User not found.', 401)
    }
    if (user.isDeleted) {
      return sendError(res, 'Account has been deleted.', 401)
    }
    if (user.forceLoggedOut) {
      return sendError(res, 'Session terminated. Please login again.', 401)
    }
    if (!user.isActive) {
      return sendError(res, 'Account is inactive. Contact support.', 403)
    }
    if (user.isBlocked) {
      return sendError(res, 'Account has been blocked. Contact support.', 403)
    }

    if (user.role === 'student') {
      const Student = require('../database/models/Student')
      const student = await Student.findOne({ userId: user._id })
      user._doc.profileCompleted = !!(student && student.dateOfBirth && student.address?.street)
    } else {
      user._doc.profileCompleted = true
    }

    req.user = user
    req.token = token
    next()
  } catch (err) {
    next(err)
  }
}

const optionalAuth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.startsWith('Bearer ')
      ? req.headers.authorization.split(' ')[1]
      : null

    if (!token) {
      req.user = null
      return next()
    }

    let decoded
    try {
      decoded = jwt.verify(token, JWT_SECRET)
    } catch {
      req.user = null
      return next()
    }

    const blacklisted = await TokenBlacklist.findOne({ token })
    if (blacklisted) {
      req.user = null
      return next()
    }

    const user = await User.findById(decoded.id)
      .select('-password -refreshToken -refreshTokenExpires')

    if (!user || user.isDeleted || user.forceLoggedOut || !user.isActive || user.isBlocked) {
      req.user = null
      return next()
    }

    if (user.role === 'student') {
      const Student = require('../database/models/Student')
      const student = await Student.findOne({ userId: user._id })
      user._doc.profileCompleted = !!(student && student.dateOfBirth && student.address?.street)
    } else {
      user._doc.profileCompleted = true
    }

    req.user = user
    req.token = token
    next()
  } catch {
    req.user = null
    next()
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// enforceCollegeAccess
// ─────────────────────────────────────────────────────────────────────────────
const enforceCollegeAccess = async (req, res, next) => {
  try {
    // Super admin bypass
    if (req.user.role === 'super_admin') {
      return next()
    }

    // ── /setup bypass ─────────────────────────────────────────
    // req.path aur req.originalUrl dono check karo
    // kyunki router nesting ke wajah se path vary kar sakta hai
    const rawPath = req.path || ''
    const origUrl = req.originalUrl || ''
    const baseUrl = req.baseUrl || ''

    const isSetupRoute =
      rawPath === '/setup' ||
      rawPath === '/setup/' ||
      origUrl.endsWith('/setup') ||
      origUrl.endsWith('/setup/') ||
      origUrl.includes('/college/setup')

    if (isSetupRoute) {
      return next()
    }
    // ──────────────────────────────────────────────────────────

    const College = require('../database/models/College')

    let college = null
    if (req.user.collegeId) {
      college = await College.findOne({
        _id: req.user.collegeId,
        createdBy: req.user._id,
        isDeleted: false
      })
    } else {
      college = await College.findOne({
        createdBy: req.user._id,
        isDeleted: false
      })
    }

    if (!college) {
      return sendError(res, 'No college profile linked to this account. Contact admin.', 404)
    }

    if (college.status === 'rejected') {
      return sendError(res, 'Your college application has been rejected. Contact admin.', 403)
    }

    if (college.status === 'suspended') {
      if (req.method !== 'GET') {
        return sendError(res, 'Your college is suspended. Only read access is allowed. Contact admin.', 403)
      }
    }

    if (college.status === 'pending') {
      const allowedPendingPaths = ['/profile', '/dashboard']
      const isAllowed =
        allowedPendingPaths.some(p => rawPath === p) ||
        rawPath.startsWith('/notifications')
      if (!isAllowed) {
        return sendError(res, 'Your college is pending approval. Limited access only.', 403)
      }
    }

    req.college = college
    next()
  } catch (err) {
    next(err)
  }
}

module.exports = { verifyToken, optionalAuth, enforceCollegeAccess }