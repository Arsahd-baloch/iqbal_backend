const eventBus = require('./eventEmitter');
const logEvent = require('./eventLogger');


eventBus.onAny = function(event, payload) {
    logEvent(event, payload).catch(err => {
        console.error('Failed to log event:', err);
    });

};


module.exports = eventBus;