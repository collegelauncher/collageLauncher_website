const cron = require('node-cron');
const Lead = require('../database/models/Lead');
const User = require('../database/models/User');
const emailService = require('../shared-services/email.service');
const logger = require('../config/logger');

// 1. Rule-based lead assignment
async function assignNewLeads() {
  try {
    // Find unassigned leads
    const unassignedLeads = await Lead.find({
      status: 'new',
      assignedTo: { $exists: false },
      isDeleted: false
    });

    if (unassignedLeads.length === 0) return;

    // Find active counselors
    const counselors = await User.find({ role: 'counselor', isActive: true, isDeleted: false });
    
    if (counselors.length === 0) {
      logger.warn('[Automation] No active counselors found to assign leads.');
      return;
    }

    logger.info(`[Automation] Assigning ${unassignedLeads.length} new leads to ${counselors.length} counselors.`);
    
    // Round-robin assignment
    for (let i = 0; i < unassignedLeads.length; i++) {
      const lead = unassignedLeads[i];
      const counselor = counselors[i % counselors.length];
      
      lead.assignedTo = counselor._id;
      await lead.save();

      // Optional: notify counselor
      try {
        const html = `
          <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; line-height: 1.6;">
            <h2 style="color: #1a56db;">New Lead Assigned</h2>
            <p>Dear <strong>${counselor.name}</strong>,</p>
            <p>A new lead (<strong>${lead.name}</strong>) has been assigned to you.</p>
            <p>Please log in to the dashboard to view details and contact the lead.</p>
          </div>
        `;
        await emailService.sendEmail(counselor.email, 'New Lead Assigned — CollegeLauncher', html);
      } catch (err) {
        logger.warn(`[Automation] Failed to notify counselor ${counselor.email}: ${err.message}`);
      }
    }
  } catch (err) {
    logger.error('[Automation] Error assigning new leads:', err);
  }
}

// 2. Reminder for untouched leads
async function remindUntouchedLeads() {
  try {
    const twoDaysAgo = new Date();
    twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);

    // Find leads assigned but not updated in last 2 days
    const untouchedLeads = await Lead.find({
      status: 'new',
      assignedTo: { $exists: true, $ne: null },
      updatedAt: { $lt: twoDaysAgo },
      isDeleted: false
    }).populate('assignedTo');

    if (untouchedLeads.length > 0) {
      logger.info(`[Automation] Found ${untouchedLeads.length} untouched leads. Sending reminders.`);
      
      for (const lead of untouchedLeads) {
        if (lead.assignedTo && lead.assignedTo.email) {
          const html = `
            <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; line-height: 1.6;">
              <h2 style="color: #d97706;">Lead Follow-up Reminder</h2>
              <p>Dear <strong>${lead.assignedTo.name}</strong>,</p>
              <p>The lead <strong>${lead.name}</strong> has been in 'new' status for over 48 hours.</p>
              <p>Please review and follow up as soon as possible.</p>
            </div>
          `;
          emailService.sendEmail(lead.assignedTo.email, 'Action Required: Untouched Lead', html).catch(() => {});
        }
      }
    }
  } catch (err) {
    logger.error('[Automation] Error reminding untouched leads:', err);
  }
}

function startAutomationJobs() {
  logger.info('[Automation] Initializing lead automation jobs...');
  
  // Every 15 minutes: Check and assign new leads
  cron.schedule('*/15 * * * *', () => {
    assignNewLeads();
  });

  // Daily at 9:00 AM: Send reminders for untouched leads
  cron.schedule('0 9 * * *', () => {
    remindUntouchedLeads();
  });

  // Every minute: Process pending automation executions (Event-driven drip campaigns)
  const automationEngineService = require('../services/automationEngineService');
  cron.schedule('* * * * *', () => {
    automationEngineService.processPendingExecutions();
  });
}

module.exports = { startAutomationJobs };
