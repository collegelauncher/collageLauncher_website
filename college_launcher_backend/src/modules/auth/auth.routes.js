const express = require('express')
const router = express.Router()

const controller = require('./auth.controller')
const { verifyToken } = require('../../middleware/auth.middleware')

// ── Public routes (no auth required) ──
router.post('/register',        controller.register)
router.post('/login',           controller.login)
router.post('/refresh-token',   controller.refreshToken)
router.post('/forgot-password', controller.forgotPassword)
router.post('/reset-password',  controller.resetPassword)
router.post('/verify-email',    controller.verifyEmail)
router.post('/send-otp',        controller.sendOTP)
router.post('/verify-otp',      controller.verifyOTP)

// ── Protected routes (verifyToken required) ──
router.post('/logout',          verifyToken, controller.logout)
router.post('/change-password', verifyToken, controller.changePassword)
router.get('/me',               verifyToken, controller.getMe)

module.exports = router
