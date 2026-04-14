const express = require('express');
const router = express.Router();
const { getDashboardStats, getPendingVerifications,getRecentActivity ,getAnalytics} = require('./dashboard.controller');
const verifyToken = require('../../middleware/auth.middleware');
const allowRoles = require('../../middleware/role.middleware');




router.get('/dashboard', verifyToken, allowRoles('admin'), getDashboardStats);
router.get('/pending-verifications',verifyToken, getPendingVerifications);
router.get('/recent-activity',verifyToken, getRecentActivity);
router.get('/analytics',verifyToken, getAnalytics);


module.exports = router;