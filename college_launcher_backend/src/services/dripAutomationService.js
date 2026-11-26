const DripCampaignLog = require('../database/models/DripCampaignLog');
const Lead = require('../database/models/Lead');
const College = require('../database/models/College');
const recommendationEngine = require('./recommendationEngine');

class DripAutomationService {
  /**
   * Trigger Day 0 Welcome Journey Immediately upon lead creation
   */
  async triggerDay0Welcome(leadId) {
    const lead = await Lead.findById(leadId).populate('collegeInterest').lean();
    if (!lead) return null;

    const collegeName = lead.collegeName || lead.collegeInterest?.[0]?.name || 'Top Institutions';
    const courseName = lead.courseName || lead.courseInterest || lead.course || 'B.Tech';

    const messageContent = `Hello ${lead.name}, Welcome to CollegeLauncher.
You recently explored ${collegeName} for ${courseName} admission.
We will help you with admission dates, eligibility, fees, and top alternatives.
Apply Now: https://collegelauncher.in/colleges`;

    const log = await DripCampaignLog.create({
      leadId: lead._id,
      collegeId: lead.collegeInterest?.[0]?._id || null,
      courseName,
      dayOffset: 0,
      channel: 'whatsapp',
      templateName: 'welcome_day_0',
      messageContent,
      status: 'sent',
      sentAt: new Date()
    });

    // Update lead journey step
    await Lead.findByIdAndUpdate(lead._id, { journeyStep: 0 });

    return log;
  }

  /**
   * Trigger Day 2 Admission Update
   */
  async triggerDay2AdmissionUpdate(leadId) {
    const lead = await Lead.findById(leadId).populate('collegeInterest').lean();
    if (!lead) return null;

    const collegeName = lead.collegeName || lead.collegeInterest?.[0]?.name || 'XYZ College';
    const courseName = lead.courseName || lead.courseInterest || 'B.Tech';

    const messageContent = `${collegeName} Admission Update 2026:
Last Date: 15 June 2027
Eligibility: 12th PCM / Qualified Minimum 60%
Entrance: JEE Main / University Entrance Accepted.
Contact Counsellor for direct seat allocation.`;

    const log = await DripCampaignLog.create({
      leadId: lead._id,
      collegeId: lead.collegeInterest?.[0]?._id || null,
      courseName,
      dayOffset: 2,
      channel: 'whatsapp',
      templateName: 'admission_update_day_2',
      messageContent,
      status: 'sent',
      sentAt: new Date()
    });

    await Lead.findByIdAndUpdate(lead._id, { journeyStep: 2 });
    return log;
  }

  /**
   * Trigger Day 5 Recommendations
   */
  async triggerDay5Recommendations(leadId) {
    const lead = await Lead.findById(leadId).lean();
    if (!lead) return null;

    const courseName = lead.courseName || lead.courseInterest || 'B.Tech';
    const city = lead.location?.city || lead.location?.state || 'Delhi';

    // Fetch AI Recommendations
    const recommendations = await recommendationEngine.recommendColleges({
      courseName,
      preferredLocations: [city],
      budgetMax: 500000,
      limit: 3
    });

    const collegeListStr = recommendations.map((r, i) => 
      `${i+1}. ${r.college.name} (Match: ${r.matchPercentage}%)`
    ).join('\n');

    const messageContent = `Similar Colleges You May Like for ${courseName}:

${collegeListStr}

Explore details on CollegeLauncher: https://collegelauncher.in/colleges`;

    const log = await DripCampaignLog.create({
      leadId: lead._id,
      courseName,
      dayOffset: 5,
      channel: 'whatsapp',
      templateName: 'recommendations_day_5',
      messageContent,
      status: 'sent',
      sentAt: new Date()
    });

    await Lead.findByIdAndUpdate(lead._id, { journeyStep: 5 });
    return log;
  }

  /**
   * Trigger Day 10 Counsellor Assistance Prompt
   */
  async triggerDay10CounsellorPrompt(leadId) {
    const lead = await Lead.findById(leadId).lean();
    if (!lead) return null;

    const messageContent = `Counsellor Assistance for ${lead.name}:
Need help selecting the right college for ${lead.courseName || 'higher education'}?
Talk to our expert admission counsellor today for personalized guidance.
Book Free Call: https://collegelauncher.in/contact`;

    const log = await DripCampaignLog.create({
      leadId: lead._id,
      dayOffset: 10,
      channel: 'whatsapp',
      templateName: 'counsellor_prompt_day_10',
      messageContent,
      status: 'sent',
      sentAt: new Date()
    });

    await Lead.findByIdAndUpdate(lead._id, { journeyStep: 10 });
    return log;
  }
}

module.exports = new DripAutomationService();
