const visitorTrackingService = require('../services/visitorTrackingService');

exports.trackEvent = async (req, res) => {
  try {
    const ipAddress = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    const userAgent = req.headers['user-agent'];

    const result = await visitorTrackingService.trackEvent({
      ...req.body,
      ipAddress,
      userAgent
    });

    res.status(200).json({ success: true, data: result });
  } catch (error) {
    console.error('Visitor Tracking Error:', error);
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.mergeHistory = async (req, res) => {
  try {
    const { visitorId, leadId } = req.body;
    const result = await visitorTrackingService.mergeVisitorHistoryWithLead(visitorId, leadId);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getTimeline = async (req, res) => {
  try {
    const { id } = req.params;
    const timeline = await visitorTrackingService.getVisitorTimeline(id);
    res.status(200).json({ success: true, data: timeline });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getAllEvents = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 100;
    const events = await visitorTrackingService.getAllVisitorEvents(limit);
    res.status(200).json({ success: true, data: events });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
