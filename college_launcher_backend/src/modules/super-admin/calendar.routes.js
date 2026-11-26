const express = require('express');
const router = express.Router();
const calendarController = require('./calendar.controller');

router.post('/', calendarController.createEvent);
router.get('/', calendarController.getEvents);
router.put('/:id', calendarController.updateEvent);
router.delete('/:id', calendarController.deleteEvent);

module.exports = router;
