const mongoose = require('mongoose');
const Lead = require('../database/models/Lead');
const Counselor = require('../database/models/Counselor');
const eventBus = require('../utils/eventBus');

/**
 * Automatically assigns a lead to a matching counselor based on location and course.
 * Uses Round-Robin to distribute leads evenly among matching counselors.
 * 
 * @param {String} leadId - The ID of the newly created lead
 * @returns {Boolean} true if assigned, false otherwise
 */
const assignLeadToCounselor = async (leadId) => {
  try {
    const lead = await Lead.findById(leadId);
    if (!lead) {
      console.warn(`[Auto-Assign] Lead not found for ID: ${leadId}`);
      return false;
    }

    // Determine the desired location and course from the lead
    let desiredCity = 'Delhi'; // default fallback for safety
    if (lead.location && lead.location.city) desiredCity = lead.location.city;
    else if (lead.city) desiredCity = lead.city;
    else if (lead.preferredCountry) desiredCity = lead.preferredCountry;

    const desiredCourse = lead.courseInterest || lead.courseName || lead.course || '';

    // Find active counselors matching the city and department
    // In MongoDB, we use case-insensitive regex for string matching just to be safe
    const query = {
      isDeleted: { $ne: true }
    };

    if (desiredCity) {
      query.city = new RegExp(`^${desiredCity}$`, 'i');
    }

    // Try finding exact course match first
    let counselors = [];
    if (desiredCourse) {
      counselors = await Counselor.find({
        ...query,
        department: new RegExp(`^${desiredCourse}$`, 'i')
      }).sort({ lastAssignedLeadAt: 1 }); // Oldest assignment first (Round Robin)
    }

    // Fallback: If no counselor matches the course, try finding by just city
    if (!counselors || counselors.length === 0) {
      counselors = await Counselor.find(query).sort({ lastAssignedLeadAt: 1 });
    }

    // Fallback: If still no counselor, just find ANY active counselor
    if (!counselors || counselors.length === 0) {
      counselors = await Counselor.find({ isDeleted: { $ne: true } }).sort({ lastAssignedLeadAt: 1 });
    }

    // If we have counselors, pick the first one (due to sorting, this is the one waiting longest)
    if (counselors && counselors.length > 0) {
      const selectedCounselor = counselors[0];

      // Update Lead
      lead.assignedTo = selectedCounselor.userId;
      lead.counselorAssignedAt = new Date();
      await lead.save();

      // Update Counselor
      selectedCounselor.lastAssignedLeadAt = new Date();
      await selectedCounselor.save();

      console.log(`[Auto-Assign] Lead ${lead._id} assigned to Counselor ${selectedCounselor.userId} (Employee ID: ${selectedCounselor.employeeId})`);
      
      // Emit event so notification can be sent
      eventBus.emit('lead.assigned', lead);
      return true;
    } else {
      console.warn(`[Auto-Assign] No active counselors available to assign lead ${leadId}. Remaining unassigned.`);
      return false;
    }
  } catch (error) {
    console.error(`[Auto-Assign] Error assigning lead ${leadId}:`, error);
    return false;
  }
};

module.exports = {
  assignLeadToCounselor
};
