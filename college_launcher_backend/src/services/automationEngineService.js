const eventBus = require('../events/eventBus');
const AutomationRule = require('../database/models/AutomationRule');
const AutomationExecution = require('../database/models/AutomationExecution');
const notificationService = require('./notificationService');
const Lead = require('../database/models/Lead');
const Counselor = require('../database/models/Counselor');

class AutomationEngineService {
  constructor() {
    // Listen to standard trigger events
    eventBus.on('lead.created', (lead) => this.handleEvent('lead.created', lead));
    // Could add more like 'college.viewed', etc.
  }

  async handleEvent(eventName, payload) {
    try {
      // 1. Fetch active rules for this event
      const rules = await AutomationRule.find({ triggerEvent: eventName, isActive: true, isDeleted: false }).lean();
      if (!rules.length) return;

      // 2. Evaluate conditions for each rule
      for (const rule of rules) {
        if (this.evaluateConditions(rule.conditions, payload)) {
          // 3. Prevent duplicate executions if cooldown applies
          const hasRecentExecution = await this.checkCooldown(rule, payload);
          if (hasRecentExecution) continue;

          // 4. Schedule actions
          await this.scheduleActions(rule, payload);
        }
      }
    } catch (err) {
      console.error(`[AutomationEngine] Failed handling event ${eventName}:`, err);
    }
  }

  evaluateConditions(conditions, payload) {
    if (!conditions || Object.keys(conditions).length === 0) return true;
    
    // Very basic condition evaluator. In production this would use lodash or a JSON logic library.
    for (const [key, expectedValue] of Object.entries(conditions)) {
      if (payload[key] !== expectedValue) return false;
    }
    return true;
  }

  async checkCooldown(rule, payload) {
    if (!rule.cooldownMinutes || rule.cooldownMinutes <= 0) return false;
    if (!payload._id) return false; // Needs a target ID (e.g. Lead ID)

    const cutoff = new Date(Date.now() - (rule.cooldownMinutes * 60 * 1000));
    const recentExecution = await AutomationExecution.findOne({
      ruleId: rule._id,
      targetId: payload._id,
      createdAt: { $gte: cutoff }
    });

    return !!recentExecution;
  }

  async scheduleActions(rule, payload) {
    for (const action of rule.actions) {
      const scheduledFor = new Date(Date.now() + (action.delayMinutes || 0) * 60 * 1000);
      
      const execution = await AutomationExecution.create({
        ruleId: rule._id,
        targetId: payload._id, // Assuming payload is a Lead
        actionType: action.type,
        payload: action.payload, // Store dynamic context like { courseName: payload.courseName }
        scheduledFor,
        status: 'pending'
      });

      console.log(`[AutomationEngine] Scheduled ${action.type} for Lead ${payload._id} at ${scheduledFor}`);
    }
  }

  /**
   * Called by the node-cron worker every minute
   */
  async processPendingExecutions() {
    try {
      // Loop to process up to 50 jobs safely one by one to prevent race conditions
      for (let i = 0; i < 50; i++) {
        const job = await AutomationExecution.findOneAndUpdate(
          { status: 'pending', scheduledFor: { $lte: new Date() } },
          { $set: { status: 'processing' } },
          { new: true }
        );

        if (!job) break; // No more pending jobs

        try {
          if (job.actionType === 'notification') {
            const lead = await Lead.findById(job.targetId).lean();
            if (!lead) throw new Error('Lead not found');

            const to = { phone: lead.phone, email: lead.email };
            
            const CommunicationLog = require('../database/models/CommunicationLog');
            await CommunicationLog.create({
              leadId: lead._id,
              type: job.payload.channel === 'whatsapp' ? 'whatsapp' : job.payload.channel === 'email' ? 'email' : 'sms',
              direction: 'outbound',
              content: `[Automation Template: ${job.payload.template}]\n` + JSON.stringify(job.payload.data || {}, null, 2),
              status: 'sent'
            });

            await notificationService.send(job.payload.channel, to, job.payload.template, { ...lead, ...job.payload });
            
            job.status = 'completed';
            job.executionLog = 'Notification sent successfully.';
          } else if (job.actionType === 'assign_counselor') {
            // Can be expanded to assign a counsellor dynamically
            job.status = 'completed';
          }
        } catch (execErr) {
          job.status = 'failed';
          job.executionLog = execErr.message;
        }

        await job.save();
      }
    } catch (err) {
      console.error('[AutomationEngine] Cron Worker Error:', err);
    }
  }
}

// Instantiate to start listening
const automationEngineService = new AutomationEngineService();
module.exports = automationEngineService;
