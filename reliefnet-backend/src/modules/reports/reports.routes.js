const express = require('express');
const router = express.Router();

const {
  generateReport,
  getReports,
  getReportById
} = require('./reports.controller');

const { authenticate, allowRoles } = require('../../middleware/auth.middleware');
const { validate } = require('../../middleware/validate.middleware');
const {
  createReportSchema
} = require('./reports.validation');

// ================= CREATE REPORT =================
router.post(
  '/',
  authenticate,
  allowRoles(['admin', 'ngo_admin']),
  validate(createReportSchema),
  generateReport
);

// ================= LIST REPORTS =================
router.get(
  '/',
  authenticate,
  allowRoles(['admin', 'ngo_admin']),
  getReports
);

// ================= GET REPORT =================
router.get(
  '/:id',
  authenticate,
  allowRoles(['admin', 'ngo_admin']),
  getReportById
);

module.exports = router;



// daily_donation_summary
// ngo_performance_view
// campaign_progress_view

// 📑 REPORTS
// Generate report
// POST /reports
// List reports
// GET /reports
// Get report
// GET /reports/:id