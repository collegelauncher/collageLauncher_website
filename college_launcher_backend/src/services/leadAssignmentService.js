const Counselor = require('../database/models/Counselor');
const Lead = require('../database/models/Lead');
const User = require('../database/models/User');
const Notification = require('../database/models/Notification');
const emailService = require('../shared-services/email.service');
const whatsappService = require('../shared-services/whatsapp.service');
const zohoService = require('./zohoService');
const logger = require('../config/logger');

class LeadAssignmentService {
  /**
   * Auto Assign Lead 1-by-1 (Round-Robin) to Active Counselors
   * And trigger instant Email & WhatsApp Automations
   */
  async autoAssignLead(leadId) {
    let lead = typeof leadId === 'object' && typeof leadId.save === 'function' ? leadId : null;
    if (!lead) {
      const id = typeof leadId === 'object' ? (leadId._id || leadId.id) : leadId;
      lead = await Lead.findById(id);
    }
    if (!lead) return null;

    // Find all active counselor users
    const counselorUsers = await User.find({
      role: 'counselor',
      isActive: true,
      isDeleted: false
    }).select('_id name email phone specialization region');

    if (!counselorUsers || counselorUsers.length === 0) {
      logger.warn('[LeadAssignment] No active counselors found in system.');
      // Send student thank you email anyway
      if (lead.email) {
        emailService.sendLeadThankYouEmail(lead.email, lead.name, lead.courseInterest || lead.courseName, 'Admissions Team')
          .catch(err => logger.error('[LeadAssignment] Email failed:', err.message));
      }
      if (lead.phone) {
        whatsappService.sendLeadWelcome(lead.phone, lead.name, lead.courseInterest || lead.courseName)
          .catch(err => logger.error('[LeadAssignment] WhatsApp failed:', err.message));
      }
      return null;
    }

    // Ensure corresponding Counselor model records exist
    const counselorIds = counselorUsers.map(u => u._id);
    const counselorProfiles = await Counselor.find({
      userId: { $in: counselorIds },
      isDeleted: false
    });

    const profileMap = new Map();
    counselorProfiles.forEach(p => profileMap.set(p.userId.toString(), p));

    // Combine users and profiles
    const activeCounselors = counselorUsers.map(u => {
      const p = profileMap.get(u._id.toString());
      return {
        userId: u._id,
        user: u,
        profileId: p?._id,
        employeeId: p?.employeeId || `EMP${u._id.toString().slice(-6).toUpperCase()}`,
        specialization: u.specialization || p?.specialization || 'General',
        lastAssignedLeadAt: p?.lastAssignedLeadAt ? new Date(p.lastAssignedLeadAt).getTime() : 0
      };
    });

    // 1-by-1 Sequential Round-Robin: Sort by lastAssignedLeadAt ascending (oldest / never assigned first)
    activeCounselors.sort((a, b) => a.lastAssignedLeadAt - b.lastAssignedLeadAt);

    const selected = activeCounselors[0];

    // Assign to Lead
    lead.assignedTo = selected.userId;
    lead.counselorAssignedAt = new Date();
    await lead.save();

    // Update counselor's lastAssignedLeadAt in DB for circular round-robin
    if (selected.profileId) {
      await Counselor.findByIdAndUpdate(selected.profileId, {
        lastAssignedLeadAt: new Date()
      });
    }

    logger.info(`[LeadAssignment] Lead ${lead._id} successfully assigned to Counselor ${selected.user.name} (${selected.user.email})`);

    // 1. [Point C] Dispatch Student Thank You Email
    if (lead.email) {
      emailService.sendLeadThankYouEmail(
        lead.email,
        lead.name,
        lead.courseInterest || lead.courseName,
        selected.user.name
      ).catch(err => logger.error('[LeadAssignment Student Email Error]:', err.message));
    }

    // 2. [Point D] Dispatch Student WhatsApp Welcome Message
    if (lead.phone) {
      whatsappService.sendLeadWelcome(
        lead.phone,
        lead.name,
        lead.courseInterest || lead.courseName
      ).catch(err => logger.error('[LeadAssignment Student WhatsApp Error]:', err.message));
    }

    // 3. [Point B] Dispatch Counselor New Lead Notification & Email
    if (selected.user.email) {
      emailService.sendCounselorNewLeadAlert(
        selected.user.email,
        selected.user.name,
        lead.name,
        lead.phone,
        lead.courseInterest || lead.courseName
      ).catch(err => logger.error('[LeadAssignment Counselor Email Error]:', err.message));
    }

    // 4. In-App Notification for Counselor
    try {
      await Notification.create({
        userId: selected.userId,
        title: 'New Lead Auto-Assigned',
        message: `Student ${lead.name} (${lead.courseInterest || lead.courseName || 'Inquiry'}) has been assigned to you.`,
        type: 'lead_assigned',
        metadata: { leadId: lead._id }
      });
    } catch (notifErr) {
      logger.error('[LeadAssignment Notif Error]:', notifErr.message);
    }

    // 5. Sync to Zoho CRM
    try {
      await zohoService.syncLeadToZoho({
        name: lead.name,
        email: lead.email,
        phone: lead.phone,
        courseInterest: lead.courseInterest || lead.courseName,
        collegeName: lead.collegeName || lead.collegeInterest,
        source: lead.source || 'Website Round-Robin',
        message: lead.message
      });
    } catch (zohoErr) {
      logger.error('[LeadAssignment Zoho Error]:', zohoErr.message);
    }

    return {
      leadId: lead._id,
      assignedCounselor: {
        userId: selected.userId,
        name: selected.user.name,
        email: selected.user.email,
        phone: selected.user.phone,
        employeeId: selected.employeeId,
        specialization: selected.specialization
      }
    };
  }

  /**
   * Get Counselor Dashboard Statistics
   */
  async getCounselorDashboardStats(counselorUserId) {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const todaysLeadsCount = await Lead.countDocuments({
      assignedTo: counselorUserId,
      createdAt: { $gte: startOfToday },
      isDeleted: false
    });

    const pendingCallsCount = await Lead.countDocuments({
      assignedTo: counselorUserId,
      status: { $in: ['new', 'contacted', 'pending'] },
      isDeleted: false
    });

    const hotLeadsCount = await Lead.countDocuments({
      assignedTo: counselorUserId,
      status: 'qualified',
      isDeleted: false
    });

    const admissionsClosedCount = await Lead.countDocuments({
      assignedTo: counselorUserId,
      status: { $in: ['converted', 'enrolled', 'admitted', 'deal_won'] },
      isDeleted: false
    });

    const recentLeads = await Lead.find({
      assignedTo: counselorUserId,
      isDeleted: false
    })
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    return {
      todaysLeadsCount,
      pendingCallsCount,
      hotLeadsCount,
      admissionsClosedCount,
      recentLeads
    };
  }
}

module.exports = new LeadAssignmentService();
