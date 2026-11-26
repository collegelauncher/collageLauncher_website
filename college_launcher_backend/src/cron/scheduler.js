const cron = require('node-cron');
const mongoose = require('mongoose');
const College = require('../database/models/College');
const Notification = require('../database/models/Notification');
const { emitToUser } = require('../socket/socket');
const logger = require('../config/logger');

// 1. Process scheduled notifications
async function processScheduledNotifications() {
  try {
    const now = new Date();
    // Find all notifications that are scheduled and due
    const notifications = await Notification.find({
      status: 'scheduled',
      scheduledAt: { $lte: now }
    });

    if (notifications.length > 0) {
      logger.info(`[Cron] Found ${notifications.length} scheduled notifications to dispatch.`);
      
      for (const notif of notifications) {
        notif.status = 'sent';
        await notif.save();
        
        // Emit via socket if active
        try {
          emitToUser(notif.userId.toString(), 'new_notification', notif);
        } catch (socketErr) {
          logger.warn(`[Cron] Socket emit failed for scheduled notification ${notif._id}: ${socketErr.message}`);
        }
      }
    }
  } catch (err) {
    logger.error('[Cron] Error processing scheduled notifications:', err);
  }
}

// 2. Track college contract expiry
async function checkContractExpiries() {
  try {
    const now = new Date();
    // Find colleges whose contracts have expired and status is approved
    const expiredColleges = await College.find({
      status: 'approved',
      contractEndDate: { $lt: now },
      isDeleted: false
    });

    if (expiredColleges.length > 0) {
      logger.info(`[Cron] Found ${expiredColleges.length} colleges with expired contracts.`);
      for (const college of expiredColleges) {
        college.status = 'suspended';
        await college.save();
        logger.info(`[Cron] College ${college.name} (${college._id}) contract expired. Status updated to suspended.`);
      }
    }
  } catch (err) {
    logger.error('[Cron] Error checking contract expiries:', err);
  }
}

// 3. Clear old notifications
async function clearOldNotifications() {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    // Delete read or deleted notifications older than 30 days
    const result = await Notification.deleteMany({
      $or: [
        { isRead: true, updatedAt: { $lt: thirtyDaysAgo } },
        { isDeleted: true, updatedAt: { $lt: thirtyDaysAgo } }
      ]
    });
    
    if (result.deletedCount > 0) {
      logger.info(`[Cron] Cleared ${result.deletedCount} old notifications.`);
    }
  } catch (err) {
    logger.error('[Cron] Error clearing old notifications:', err);
  }
}

// 4. Evaluate deadlines (upcoming events that have passed)
async function evaluateDeadlines() {
  try {
    const now = new Date();
    // Find colleges with upcoming events
    const colleges = await College.find({
      'events.status': 'upcoming',
      isDeleted: false
    });

    for (const college of colleges) {
      let updated = false;
      for (const event of college.events) {
        if (event.status === 'upcoming' && event.date) {
          const eventDate = new Date(event.date);
          if (!isNaN(eventDate.getTime()) && eventDate < now) {
            event.status = 'expired';
            updated = true;
          }
        }
      }
      if (updated) {
        await college.save();
        logger.info(`[Cron] Updated expired events for college ${college.name}`);
      }
    }
  } catch (err) {
    logger.error('[Cron] Error evaluating application deadlines:', err);
  }
}

function startAllJobs() {
  logger.info('[Cron] Initializing background cron jobs...');
  
  // Every minute: check and send scheduled notifications
  cron.schedule('* * * * *', () => {
    processScheduledNotifications();
  });

  // Daily at midnight: check contract expiries, evaluate deadlines, and clear old notifications
  cron.schedule('0 0 * * *', () => {
    checkContractExpiries();
    evaluateDeadlines();
    clearOldNotifications();
  });
}

module.exports = { startAllJobs };
