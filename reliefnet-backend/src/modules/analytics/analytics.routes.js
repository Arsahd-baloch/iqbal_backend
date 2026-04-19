const express = require('express');
const router = express.Router();

const {
  getDashboardMetrics,
  getSnapshots,
  getForecasts
} = require('./analytics.controller');

const { authenticate, allowRoles } = require('../../middleware/auth.middleware');

// ================= DASHBOARD =================
router.get(
  '/dashboard',
  authenticate,
  allowRoles(['admin', 'ngo_admin']),
  getDashboardMetrics
);

// ================= SNAPSHOTS =================
router.get(
  '/snapshots',
  authenticate,
  allowRoles(['admin', 'ngo_admin']),
  getSnapshots
);

// ================= FORECASTS =================
router.get(
  '/forecasts',
  authenticate,
  allowRoles(['admin', 'ngo_admin']),
  getForecasts
);

module.exports = router;






// 📊 ANALYTICS
// Global dashboard metrics
// GET /analytics/dashboard
// Snapshot data
// GET /analytics/snapshots?module=donations
// Forecasting
// GET /analytics/forecasts?campaign_id=1

