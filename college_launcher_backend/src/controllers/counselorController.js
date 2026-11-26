const leadAssignmentService = require('../services/leadAssignmentService');
const Counselor = require('../database/models/Counselor');
const Lead = require('../database/models/Lead');

exports.getCounselorDashboard = async (req, res) => {
  try {
    const userId = req.user?.id || req.query.userId;
    if (!userId) {
      return res.status(400).json({ success: false, message: 'User ID is required' });
    }

    const stats = await leadAssignmentService.getCounselorDashboardStats(userId);
    res.status(200).json({ success: true, data: stats });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.autoAssignLead = async (req, res) => {
  try {
    const { leadId } = req.body;
    const result = await leadAssignmentService.autoAssignLead(leadId);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
