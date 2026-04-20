const EVENT_TYPES = require('./eventTypes');
const eventBus = require('./eventEmitter');
const { logEvent } = require('./eventLogger');

Object.values(EVENT_TYPES).forEach((event) => {
  eventBus.on(event, async (payload) => {
    try {
      await logEvent(event, payload);
    } catch (err) {
      console.error('Event log failed:', err);
    }
  });
});

module.exports = eventBus;