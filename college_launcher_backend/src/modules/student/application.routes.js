const express = require('express')
const router = express.Router()
const draftController = require('./draft.controller')
const { verifyToken } = require('../../middleware/auth.middleware')
const { authorize } = require('../../middleware/rbac.middleware')

// Apply authentication middleware
router.use(verifyToken)
router.use(authorize('student', 'super_admin'))

// Matches POST /api/application/draft
router.post('/draft', draftController.createOrUpdateDraft)

// Matches GET /api/application/draft/:id
router.get('/draft/:id', draftController.getDraftSummary)

// Matches POST /api/application/submit
router.post('/submit', draftController.submitDraftUnified)

module.exports = router
