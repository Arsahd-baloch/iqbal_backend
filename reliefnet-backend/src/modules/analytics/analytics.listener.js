const eventBus = require('../../events');
const EVENT_TYPES = require('../../events/eventTypes');
const AnalyticsService = require('./analytics.service');

// ================= DONATION =================
eventBus.on(EVENT_TYPES.DONATION_COMPLETED, async (payload) => {
  try {
    await AnalyticsService.processDonationCompleted(payload);
  } catch (err) {
    console.error('Analytics donation error:', err);
  }
});

// ================= CAMPAIGN =================
eventBus.on(EVENT_TYPES.CAMPAIGN_CREATED, async () => {
  try {
    await AnalyticsService.processCampaignCreated();
  } catch (err) {
    console.error('Analytics campaign error:', err);
  }
});

// ================= DISTRIBUTION =================
eventBus.on(EVENT_TYPES.DISTRIBUTION_DELIVERED, async () => {
  try {
    await AnalyticsService.processDistributionDelivered();
  } catch (err) {
    console.error('Analytics distribution error:', err);
  }
});