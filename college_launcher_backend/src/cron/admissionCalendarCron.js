const cron = require('node-cron');
const admissionCalendarService = require('../services/admissionCalendarService');

// Run every day at 9:00 AM
const startAdmissionCalendarCron = () => {
  cron.schedule('0 9 * * *', async () => {
    console.log('[CRON] Running Admission Calendar Deadline Checker...');
    try {
      const result = await admissionCalendarService.checkAndSendDeadlineAlerts();
      console.log(`[CRON] Admission Alerts Sent: ${result.totalAlertsSent} for ${result.totalEvents} events.`);
    } catch (err) {
      console.error('[CRON ERROR] Admission Calendar Cron Failed:', err);
    }
  });
  console.log('[CRON] Admission Calendar Scheduler Initialized.');
};

module.exports = startAdmissionCalendarCron;
