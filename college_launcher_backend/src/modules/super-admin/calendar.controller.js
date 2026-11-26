const AdmissionCalendarEvent = require('../../database/models/AdmissionCalendarEvent');
const College = require('../../database/models/College');

// Create a new calendar event
const createEvent = async (req, res) => {
  try {
    const { collegeId, courseName, academicYear, admissionStartDate, admissionEndDate, examDate, counsellingDate, entranceExamsAccepted, totalSeats, eligibilityCriteria, status } = req.body;

    const college = await College.findById(collegeId);
    if (!college) {
      return res.status(404).json({ success: false, message: 'College not found' });
    }

    const newEvent = new AdmissionCalendarEvent({
      collegeId,
      courseName,
      academicYear,
      admissionStartDate,
      admissionEndDate,
      examDate,
      counsellingDate,
      entranceExamsAccepted,
      totalSeats,
      eligibilityCriteria,
      status
    });

    await newEvent.save();

    res.status(201).json({ success: true, data: newEvent, message: 'Event created successfully' });
  } catch (error) {
    console.error('Error creating calendar event:', error);
    res.status(500).json({ success: false, message: 'Internal Server Error' });
  }
};

// Get all events
const getEvents = async (req, res) => {
  try {
    const events = await AdmissionCalendarEvent.find()
      .populate('collegeId', 'name location logo')
      .sort({ admissionEndDate: 1 });

    res.status(200).json({ success: true, data: events });
  } catch (error) {
    console.error('Error fetching calendar events:', error);
    res.status(500).json({ success: false, message: 'Internal Server Error' });
  }
};

// Update an event
const updateEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedEvent = await AdmissionCalendarEvent.findByIdAndUpdate(id, req.body, { new: true });

    if (!updatedEvent) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    res.status(200).json({ success: true, data: updatedEvent, message: 'Event updated successfully' });
  } catch (error) {
    console.error('Error updating calendar event:', error);
    res.status(500).json({ success: false, message: 'Internal Server Error' });
  }
};

// Delete an event
const deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedEvent = await AdmissionCalendarEvent.findByIdAndDelete(id);

    if (!deletedEvent) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    res.status(200).json({ success: true, message: 'Event deleted successfully' });
  } catch (error) {
    console.error('Error deleting calendar event:', error);
    res.status(500).json({ success: false, message: 'Internal Server Error' });
  }
};

module.exports = {
  createEvent,
  getEvents,
  updateEvent,
  deleteEvent
};
