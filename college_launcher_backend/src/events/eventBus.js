const EventEmitter = require('events');

class EventBus extends EventEmitter {}

// Create a single shared instance of the event bus
const eventBus = new EventBus();

// Increase max listeners if we expect many services to subscribe
eventBus.setMaxListeners(20);

// Log all events in development
if (process.env.NODE_ENV !== 'production') {
  const originalEmit = eventBus.emit;
  eventBus.emit = function (eventName, ...args) {
    console.log(`[EventBus] Emitted: ${eventName}`);
    return originalEmit.apply(eventBus, [eventName, ...args]);
  };
}

// Global Auto-Assignment, Communications, and Zoho CRM Sync listener
eventBus.on('lead.created', (lead) => {
  try {
    const leadAssignmentService = require('../services/leadAssignmentService');
    leadAssignmentService.autoAssignLead(lead).catch(err => {
      console.error('[EventBus Auto-Assign Warning]:', err.message);
    });
  } catch (err) {
    console.error('[EventBus Lead Created Trigger Error]:', err.message);
  }
});

eventBus.on('lead.updated', (lead) => {
  try {
    const zohoService = require('../services/zohoService');
    zohoService.syncLeadToZoho(lead).catch(err => {
      console.error('[EventBus Zoho Sync Warning]:', err.message);
    });
  } catch (err) {
    console.error('[EventBus Zoho Trigger Error]:', err.message);
  }
});

module.exports = eventBus;
