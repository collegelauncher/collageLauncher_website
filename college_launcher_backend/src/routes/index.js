const express = require('express')
const router = express.Router()

router.use('/auth',        require('../modules/auth/auth.routes'))
router.use('/super-admin', require('../modules/super-admin/superAdmin.routes'))
router.use('/student',     require('../modules/student/student.routes'))
router.use('/college',     require('../modules/college/college.routes'))
router.use('/counselor',   require('../modules/counselor/counselor.routes'))
router.use('/agent',       require('../modules/agent/agent.routes'))
router.use('/finance',     require('../modules/finance/finance.routes'))
router.use('/public',      require('../modules/public/public.routes'))
router.use('/public/crm',  require('./crmRoutes'))
router.use('/zoho',        require('./zohoRoutes'))

// Razorpay Webhook (unauthenticated)
const webhookController = require('../modules/student/webhook.controller')
router.post('/payments/webhook', webhookController.handleWebhook)
router.post('/payment/webhook', webhookController.handleWebhook) // Alias matching diagram exactly

// Application & Payment routes (aligned with SVG flow)
router.use('/application', require('../modules/student/application.routes'))
router.use('/payment',     require('../modules/student/payment.routes'))

module.exports = router
