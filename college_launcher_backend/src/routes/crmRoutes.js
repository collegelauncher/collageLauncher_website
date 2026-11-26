const express = require('express');
const router = express.Router();
const visitorTrackingController = require('../controllers/visitorTrackingController');
const counselorController = require('../controllers/counselorController');
const recommendationEngine = require('../services/recommendationEngine');
const dripAutomationService = require('../services/dripAutomationService');
const admissionCalendarService = require('../services/admissionCalendarService');

// --- VISITOR TRACKING ENDPOINTS ---
router.post('/tracking/event', visitorTrackingController.trackEvent);
router.post('/tracking/merge', visitorTrackingController.mergeHistory);
router.get('/tracking/timeline/:id', visitorTrackingController.getTimeline);
router.get('/tracking/events', visitorTrackingController.getAllEvents);

// --- AI RECOMMENDATION ENGINE ENDPOINTS ---
router.post('/recommendations/match', async (req, res) => {
  try {
    const recommendations = await recommendationEngine.recommendColleges(req.body);
    res.status(200).json({ success: true, data: recommendations });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// --- DRIP AUTOMATION JOURNEY TRIGGERS ---
// DEPRECATED: Replaced by the new AutomationEngineService
router.post('/drip/trigger-day0', async (req, res) => {
  res.status(410).json({ success: false, message: 'Endpoint deprecated. Automation is now event-driven.' });
});

// --- COUNSELOR CRM & AUTO-ASSIGNMENT ENDPOINTS ---
router.get('/counselor/dashboard', counselorController.getCounselorDashboard);
router.post('/counselor/auto-assign', counselorController.autoAssignLead);

// --- ADMISSION CALENDAR DEADLINE ALERTS ENDPOINT ---
router.post('/admission-calendar/check-deadlines', async (req, res) => {
  try {
    const result = await admissionCalendarService.checkAndSendDeadlineAlerts();
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

module.exports = router;
