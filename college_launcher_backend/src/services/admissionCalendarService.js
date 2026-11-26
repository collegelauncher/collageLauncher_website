const AdmissionCalendarEvent = require('../database/models/AdmissionCalendarEvent');
const Lead = require('../database/models/Lead');
const College = require('../database/models/College');
const emailService = require('../shared-services/email.service');
const whatsappService = require('../shared-services/whatsapp.service');
const logger = require('../config/logger');

class AdmissionCalendarService {
  /**
   * Create or update Admission Calendar Event
   */
  async upsertEvent(eventData) {
    const { collegeId, courseName } = eventData;
    
    let event = await AdmissionCalendarEvent.findOne({ collegeId, courseName });
    if (!event) {
      event = new AdmissionCalendarEvent(eventData);
    } else {
      Object.assign(event, eventData);
    }
    await event.save();
    return event;
  }

  /**
   * [Point F] Check upcoming admission deadlines and send automated WhatsApp + Email alerts
   */
  async checkAndSendDeadlineAlerts() {
    const today = new Date();
    const in7Days = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);

    // Find closing events
    const closingEvents = await AdmissionCalendarEvent.find({
      admissionEndDate: { $gte: today, $lte: in7Days },
      status: { $ne: 'closed' }
    }).populate('collegeId').lean();

    const sentAlerts = [];

    for (const ev of closingEvents) {
      const collegeName = ev.collegeId?.name || 'Top University';
      const courseName = ev.courseName || 'Degree Course';
      const daysRemaining = Math.ceil((new Date(ev.admissionEndDate) - today) / (1000 * 60 * 60 * 24));

      // Find leads interested in this course or college
      const leads = await Lead.find({
        $or: [
          { collegeInterest: ev.collegeId?._id },
          { courseName: new RegExp(courseName, 'i') },
          { courseInterest: new RegExp(courseName, 'i') }
        ],
        isDeleted: false
      }).limit(100).lean();

      for (const lead of leads) {
        // 1. Send Email Alert
        if (lead.email) {
          emailService.sendAdmissionDeadlineAlert(
            lead.email,
            lead.name,
            collegeName,
            courseName,
            ev.admissionEndDate
          ).catch(err => logger.error(`[Deadline Alert Email Error] ${lead.email}:`, err.message));
        }

        // 2. Send WhatsApp Alert
        if (lead.phone) {
          whatsappService.sendAdmissionDeadline(
            lead.phone,
            lead.name,
            collegeName,
            courseName,
            ev.admissionEndDate
          ).catch(err => logger.error(`[Deadline Alert WhatsApp Error] ${lead.phone}:`, err.message));
        }

        sentAlerts.push({
          leadId: lead._id,
          leadName: lead.name,
          collegeName,
          courseName,
          daysRemaining
        });
      }
    }

    logger.info(`[AdmissionCalendar] Processed ${closingEvents.length} events, dispatched ${sentAlerts.length} alerts.`);
    return { totalEvents: closingEvents.length, totalAlertsSent: sentAlerts.length, alerts: sentAlerts };
  }
}

module.exports = new AdmissionCalendarService();
