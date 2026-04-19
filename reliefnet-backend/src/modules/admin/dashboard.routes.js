const express = require('express');
const router = express.Router();
const { getDashboardStats, getPendingVerifications, getRecentActivity, getAnalytics } = require('./dashboard.controller');
const { authenticate } = require('../../middleware/auth.middleware');
const allowRoles = require('../../middleware/role.middleware');




router.get('/dashboard', authenticate, allowRoles('admin'), getDashboardStats);
router.get('/pending-verifications', authenticate, getPendingVerifications);
router.get('/recent-activity', authenticate, getRecentActivity);
router.get('/analytics', authenticate, getAnalytics);


module.exports = router;