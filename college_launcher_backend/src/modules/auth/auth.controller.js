const authService = require('./auth.service')
const { sendSuccess } = require('../../common/utils/response')
const { asyncHandler } = require('../../common/utils/helpers')

// ─────────────────────────────────────────
// POST /api/auth/register
// ─────────────────────────────────────────
const register = asyncHandler(async (req, res) => {
  const result = await authService.register(req.body)
  return sendSuccess(
    res,
    result,
    'Registration successful. Please verify your email.',
    201
  )
})

// ─────────────────────────────────────────
// POST /api/auth/login
// ─────────────────────────────────────────
const login = asyncHandler(async (req, res) => {
  const { email, password, role } = req.body
  const result = await authService.login(email, password, role)
  return sendSuccess(res, result, 'Login successful.')
})

// ─────────────────────────────────────────
// POST /api/auth/logout  (protected)
// ─────────────────────────────────────────
const logout = asyncHandler(async (req, res) => {
  await authService.logout(req.user._id, req.token)
  return sendSuccess(res, null, 'Logged out successfully.')
})

// ─────────────────────────────────────────
// POST /api/auth/refresh-token
// ─────────────────────────────────────────
const refreshToken = asyncHandler(async (req, res) => {
  const result = await authService.refreshAccessToken(req.body.refreshToken)
  return sendSuccess(res, result, 'Token refreshed.')
})

// ─────────────────────────────────────────
// POST /api/auth/forgot-password
// ─────────────────────────────────────────
const forgotPassword = asyncHandler(async (req, res) => {
  const result = await authService.forgotPassword(req.body.email)
  return sendSuccess(res, null, result.message)
})

// ─────────────────────────────────────────
// POST /api/auth/reset-password
// ─────────────────────────────────────────
const resetPassword = asyncHandler(async (req, res) => {
  const { email, otp, newPassword } = req.body
  const result = await authService.resetPassword(email, otp, newPassword)
  return sendSuccess(res, null, result.message)
})

// ─────────────────────────────────────────
// POST /api/auth/verify-email
// ─────────────────────────────────────────
const verifyEmail = asyncHandler(async (req, res) => {
  const { email, otp } = req.body
  const result = await authService.verifyEmail(email, otp)
  return sendSuccess(res, null, result.message)
})

// ─────────────────────────────────────────
// POST /api/auth/change-password  (protected)
// ─────────────────────────────────────────
const changePassword = asyncHandler(async (req, res) => {
  const { oldPassword, newPassword } = req.body
  const result = await authService.changePassword(
    req.user._id,
    oldPassword,
    newPassword,
    req.token
  )
  return sendSuccess(res, null, result.message)
})

// ─────────────────────────────────────────
// POST /api/auth/send-otp
// ─────────────────────────────────────────
const sendOTP = asyncHandler(async (req, res) => {
  const result = await authService.sendPhoneOTP(req.body.phone)
  return sendSuccess(res, null, result.message)
})

// ─────────────────────────────────────────
// POST /api/auth/verify-otp
// ─────────────────────────────────────────
const verifyOTP = asyncHandler(async (req, res) => {
  const { phone, otp } = req.body
  const result = await authService.verifyPhoneOTP(phone, otp)
  return sendSuccess(res, null, result.message)
})

// ─────────────────────────────────────────
// GET /api/auth/me  (protected)
// ─────────────────────────────────────────
const getMe = asyncHandler(async (req, res) => {
  return sendSuccess(res, { user: req.user }, 'Profile fetched.')
})

module.exports = {
  register,
  login,
  logout,
  refreshToken,
  forgotPassword,
  resetPassword,
  verifyEmail,
  changePassword,
  sendOTP,
  verifyOTP,
  getMe
}
