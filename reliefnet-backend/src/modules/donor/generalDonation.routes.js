// routes/generalDonation.routes.js
const router = require('express').Router();
const upload = require('../../middleware/upload');
const {authenticate,optionalAuth} = require('../../middleware/auth.middleware');
const {
  createDonation,
  getAllDonations,
  getMyDonations,
  getDonationById,
  deleteDonation,
} = require('./generalDonation.controller');

// Public — visitor or logged in donor
router.post('/', optionalAuth, upload.any(), createDonation);

// Logged in donor
router.get('/my', authenticate, getMyDonations);

// Admin
router.get('/', authenticate, getAllDonations);
router.get('/:id', authenticate, getDonationById);
router.delete('/:id', authenticate, deleteDonation);

module.exports = router;