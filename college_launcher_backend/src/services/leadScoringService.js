const eventBus = require('../events/eventBus');
const Lead = require('../database/models/Lead');

class LeadScoringService {
  constructor() {
    // In-memory cooldown cache: { 'leadId:eventType:collegeId': timestamp }
    this.cooldowns = new Map();
    this.COOLDOWN_MS = 15 * 60 * 1000; // 15 minutes
    
    // Bind event listeners
    eventBus.on('visitor.event.tracked', this.handleVisitorEvent.bind(this));
    eventBus.on('lead.created', this.handleLeadCreated.bind(this));
  }

  // Points mapping
  getPointsForEvent(eventType) {
    const scores = {
      'page_view': 1,
      'search': 2,
      'course_view': 2,
      'college_view': 2,
      'click': 5,          // E.g., clicked WhatsApp or phone
      'form_start': 10,    // E.g., application started
      'enquiry_submit': 20
    };
    return scores[eventType] || 0;
  }

  async handleVisitorEvent(event, session) {
    if (!event.leadId) return;

    const points = this.getPointsForEvent(event.eventType);
    if (points === 0) return;

    // Cooldown logic to prevent duplicate scoring from rapid refreshes
    const cacheKey = `${event.leadId}:${event.eventType}:${event.collegeId || 'none'}`;
    const lastScored = this.cooldowns.get(cacheKey);

    if (lastScored && (Date.now() - lastScored < this.COOLDOWN_MS)) {
      return; // Skip scoring
    }

    // Apply score
    this.cooldowns.set(cacheKey, Date.now());

    try {
      await Lead.findByIdAndUpdate(event.leadId, {
        $inc: { leadScore: points }
      });
      console.log(`[LeadScoring] +${points} applied to Lead ${event.leadId} for ${event.eventType}`);
    } catch (err) {
      console.error('[LeadScoring] Failed to update lead score:', err);
    }
  }

  async handleLeadCreated(lead) {
    // Initial lead creation score boost
    const points = this.getPointsForEvent('enquiry_submit');
    try {
      await Lead.findByIdAndUpdate(lead._id, {
        $inc: { leadScore: points }
      });
    } catch (err) {
      console.error('[LeadScoring] Failed to initialize lead score:', err);
    }
  }
}

// Instantiate to start listening
const leadScoringService = new LeadScoringService();
module.exports = leadScoringService;
