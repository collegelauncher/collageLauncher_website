const express = require('express')
const router = express.Router()
const zohoController = require('../modules/super-admin/zoho.controller')

// OAuth endpoints
router.get('/authorize', zohoController.getAuthUrl)
router.get('/auth', zohoController.getAuthUrl)
router.get('/callback', zohoController.handleCallback)
router.get('/status', zohoController.getStatus)
router.post('/test-sync', zohoController.testLeadSync)

module.exports = router
