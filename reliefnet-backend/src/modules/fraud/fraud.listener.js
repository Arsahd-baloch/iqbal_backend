const eventBus = require('../../events');
const EVENT_TYPES = require('../../events/eventTypes');

const FraudService = require('./fraud.service');
const Rules = require('./fraud.rules');

// ================= DONATION FRAUD =================
eventBus.on(EVENT_TYPES.DONATION_COMPLETED, async (payload) => {
  try {
    const { score, reasons } = Rules.evaluateDonation(payload);

    if (score > 0) {
      await FraudService.createFraudCase({
        user_id: payload.user_id,
        entity_type: 'donation',
        entity_id: payload.donation_id,
        reason: reasons.join(', '),
        risk_score: score,
        metadata: payload
      });
    }

  } catch (err) {
    console.error('Fraud donation error:', err);
  }
});

// ================= LOGIN FRAUD =================
eventBus.on('user.login.failed', async (payload) => {
  try {
    const { score, reasons } = Rules.evaluateLogin(payload);

    if (score > 0) {
      await FraudService.createFraudCase({
        user_id: payload.user_id,
        entity_type: 'login',
        entity_id: null,
        reason: reasons.join(', '),
        risk_score: score,
        metadata: payload
      });
    }

  } catch (err) {
    console.error('Fraud login error:', err);
  }
});