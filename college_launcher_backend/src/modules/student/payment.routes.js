const express = require('express')
const router = express.Router()
const draftController = require('./draft.controller')
const { verifyToken } = require('../../middleware/auth.middleware')
const { authorize } = require('../../middleware/rbac.middleware')

// Apply authentication middleware
router.use(verifyToken)
router.use(authorize('student', 'super_admin'))

// Matches POST /api/payment/create-order
router.post('/create-order', draftController.createPaymentOrderUnified)

// Matches POST /api/payment/verify
router.post('/verify', draftController.verifyPaymentUnified)

module.exports = router
