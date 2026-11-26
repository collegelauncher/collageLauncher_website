const VisitorSession = require('../database/models/VisitorSession');
const VisitorEvent = require('../database/models/VisitorEvent');
const Lead = require('../database/models/Lead');
const eventBus = require('../events/eventBus');

class VisitorTrackingService {
  /**
   * Log a page view or interaction event
   */
  async trackEvent(eventData) {
    const {
      visitorId,
      cookieId,
      eventType = 'page_view',
      url,
      path,
      title,
      collegeId,
      collegeName,
      courseName,
      category,
      durationSeconds = 0,
      ipAddress,
      userAgent,
      metadata
    } = eventData;

    if (!visitorId) {
      throw new Error('visitorId is required for tracking');
    }

    // 1. Find or create session
    let session = await VisitorSession.findOne({ visitorId });
    if (!session) {
      session = await VisitorSession.create({
        visitorId,
        cookieId: cookieId || visitorId,
        ipAddress,
        userAgent,
        firstSeenAt: new Date(),
        lastSeenAt: new Date(),
        totalVisits: 1,
        pagesViewedCount: 1,
        interests: {
          courses: courseName ? [courseName] : [],
          colleges: collegeId ? [collegeId] : [],
          cities: []
        }
      });
    } else {
      session.lastSeenAt = new Date();
      session.pagesViewedCount += 1;
      if (courseName && !session.interests.courses.includes(courseName)) {
        session.interests.courses.push(courseName);
      }
      if (collegeId && !session.interests.colleges.includes(collegeId)) {
        session.interests.colleges.push(collegeId);
      }
      await session.save();
    }

    // 2. Log Visitor Event
    const event = await VisitorEvent.create({
      visitorId,
      sessionId: session._id,
      leadId: session.leadId || null,
      userId: session.userId || null,
      eventType,
      url,
      path,
      title,
      collegeId: collegeId || null,
      collegeName,
      courseName,
      category,
      durationSeconds,
      metadata,
      timestamp: new Date()
    });

    // 3. Emit Event to EventBus
    eventBus.emit('visitor.event.tracked', event, session);

    return { session, event };
  }

  /**
   * Merge anonymous visitor browsing history with an identified Lead
   */
  async mergeVisitorHistoryWithLead(visitorId, leadId) {
    if (!visitorId || !leadId) return null;

    const lead = await Lead.findById(leadId);
    if (!lead) return null;

    // Update session with leadId
    await VisitorSession.updateMany(
      { visitorId },
      { $set: { leadId: lead._id } }
    );

    // Update all historical events with leadId
    await VisitorEvent.updateMany(
      { visitorId },
      { $set: { leadId: lead._id } }
    );

    // Update Lead historyMerged flag and attach visitorId
    lead.visitorId = visitorId;
    lead.historyMerged = true;
    await lead.save();

    // Fetch summary of all past visited colleges & courses
    const events = await VisitorEvent.find({ visitorId, eventType: 'college_view' });
    const visitedCollegeNames = [...new Set(events.map(e => e.collegeName).filter(Boolean))];
    const visitedCourses = [...new Set(events.map(e => e.courseName).filter(Boolean))];

    return {
      leadId: lead._id,
      visitorId,
      totalPastEvents: events.length,
      visitedCollegeNames,
      visitedCourses
    };
  }

  /**
   * Get full Timeline of events for a Lead/Visitor
   */
  async getVisitorTimeline(visitorIdOrLeadId) {
    const query = {};
    if (visitorIdOrLeadId.match(/^[0-9a-fA-F]{24}$/)) {
      query.$or = [{ leadId: visitorIdOrLeadId }, { visitorId: visitorIdOrLeadId }];
    } else {
      query.visitorId = visitorIdOrLeadId;
    }

    const events = await VisitorEvent.find(query)
      .sort({ timestamp: -1 })
      .limit(100)
      .lean();

    return events;
  }

  /**
   * Get all live website visitor events
   */
  async getAllVisitorEvents(limit = 100) {
    const events = await VisitorEvent.find({})
      .sort({ timestamp: -1 })
      .limit(limit)
      .lean();
    return events;
  }
}

module.exports = new VisitorTrackingService();
