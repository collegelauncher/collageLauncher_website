const cron = require('node-cron');
const AdmissionCalendarEvent = require('../database/models/AdmissionCalendarEvent');
const Lead = require('../database/models/Lead');
const Notification = require('../database/models/Notification');
const emailService = require('../shared-services/email.service');
const whatsappService = require('../shared-services/whatsapp.service');
const eventBus = require('../events/eventBus');
const logger = require('../config/logger');

/**
 * [Point F] Process admission deadlines and dispatch student alerts
 */
const processAdmissionReminders = async () => {
  try {
    console.log('[Calendar Cron] Running daily admission deadline check...');
    const today = new Date();
    
    // Find active events
    const activeEvents = await AdmissionCalendarEvent.find({
      status: { $in: ['active', 'upcoming', 'closing_soon'] }
    }).populate('collegeId');

    for (const event of activeEvents) {
      if (!event.admissionEndDate || !event.collegeId) continue;

      const endDate = new Date(event.admissionEndDate);
      const timeDiff = endDate.getTime() - today.getTime();
      const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));

      // Auto-close if deadline passed
      if (daysDiff < 0) {
        event.status = 'closed';
        await event.save();
        continue;
      }

      // If closing in 7, 3, or 1 days, mark as closing_soon and send automated alerts
      if (daysDiff <= 7 && daysDiff >= 1) {
        if (event.status !== 'closing_soon') {
          event.status = 'closing_soon';
          await event.save();
        }

        const collegeName = event.collegeId.name || 'College';
        const courseName = event.courseName || 'Course';

        // Find leads interested in this college or course
        const interestedLeads = await Lead.find({
          $or: [
            { collegeInterest: event.collegeId._id },
            { collegeName: new RegExp(collegeName, 'i') },
            { courseName: new RegExp(courseName, 'i') },
            { courseInterest: new RegExp(courseName, 'i') }
          ],
          isDeleted: false
        }).populate('assignedTo');

        for (const lead of interestedLeads) {
          if (lead.email) {
            emailService.sendAdmissionDeadlineAlert(lead.email, lead.name, collegeName, courseName, event.admissionEndDate)
              .catch(e => logger.error('[Cron Deadline Email Error]:', e.message));
          }
          if (lead.phone) {
            whatsappService.sendAdmissionDeadline(lead.phone, lead.name, collegeName, courseName, event.admissionEndDate)
              .catch(e => logger.error('[Cron Deadline WhatsApp Error]:', e.message));
          }

          if (lead.assignedTo) {
            Notification.create({
              userId: lead.assignedTo._id,
              title: 'College Deadline Approaching!',
              message: `${collegeName} admission for ${courseName} closes in ${daysDiff} days for your lead ${lead.name}.`,
              type: 'deadline_alert',
              metadata: { leadId: lead._id }
            }).catch(e => logger.error('[Cron Deadline Notif Error]:', e.message));
          }
        }
      }
    }
    console.log('[Calendar Cron] Daily admission deadline check completed.');
  } catch (error) {
    console.error('[Calendar Cron] Error running check:', error);
  }
};

/**
 * [Point E] Process scheduled follow-up date reminders for students and counselors
 */
const processFollowUpDateReminders = async () => {
  try {
    console.log('[FollowUp Cron] Checking scheduled follow-up callbacks for today...');
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const scheduledLeads = await Lead.find({
      nextFollowUpDate: { $gte: startOfToday, $lte: endOfToday },
      $or: [
        { lastReminderSentAt: { $lt: startOfToday } },
        { lastReminderSentAt: null },
        { lastReminderSentAt: { $exists: false } }
      ],
      isDeleted: false
    }).populate('assignedTo');

    for (const lead of scheduledLeads) {
      const counselorName = lead.assignedTo?.name || 'Your Assigned Counselor';

      // 1. WhatsApp Reminder to Student
      if (lead.phone) {
        whatsappService.sendFollowUpReminder(lead.phone, lead.name, counselorName)
          .catch(e => logger.error('[FollowUp WhatsApp Error]:', e.message));
      }

      // 2. Email Reminder to Student
      if (lead.email) {
        emailService.sendFollowUpReminder(lead.email, lead.name, counselorName, lead.nextFollowUpDate)
          .catch(e => logger.error('[FollowUp Email Error]:', e.message));
      }

      // 3. Alert Counselor Dashboard
      if (lead.assignedTo) {
        Notification.create({
          userId: lead.assignedTo._id,
          title: '⏰ Follow-up Consultation Today',
          message: `You have a scheduled follow-up callback today with student ${lead.name} (${lead.phone}).`,
          type: 'followup_reminder',
          metadata: { leadId: lead._id }
        }).catch(e => logger.error('[FollowUp Counselor Notif Error]:', e.message));
      }

      lead.lastReminderSentAt = new Date();
      await lead.save();
    }

    console.log(`[FollowUp Cron] Processed ${scheduledLeads.length} follow-up reminders.`);
  } catch (error) {
    console.error('[FollowUp Cron] Error:', error);
  }
};

// Start cron jobs
const startCalendarCron = () => {
  // Run daily at 09:00 AM
  cron.schedule('0 9 * * *', async () => {
    await processAdmissionReminders();
    await processFollowUpDateReminders();
  });
  console.log('[Calendar & FollowUp Cron] Scheduled daily check for 09:00 AM');
};

module.exports = {
  processAdmissionReminders,
  processFollowUpDateReminders,
  startCalendarCron
};
