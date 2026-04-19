const db = require('../config/db');


const logEvent = async (eventTypes, payload) => {
    await db.query(
        `
        INSERT INTO domain_events (event_type, payload)
        VALUES ($1, $2)
        `,
        [eventTypes, payload]
    );
};

module.exports = {
    logEvent
};