const express = require('express');
const router = express.Router();

const controller = require('./ngos.controller');
const { authenticate, allowRoles, optionalAuth } = require('../../middleware/auth.middleware');

// Create NGO (auth required)
router.post('/', authenticate, controller.createNgo);

// Get NGOs (public + optional auth for admin to see pending)
router.get('/', optionalAuth, controller.getNgos);

// Get single NGO
router.get('/:id', controller.getNgoById);

// Verify NGO (admin only) - place BEFORE generic patch
router.patch(
  '/:id/verify',
  authenticate,
  allowRoles(['admin']),
  controller.verifyNgo
);

// Update NGO (owner or admin handled in service)
router.patch(
  '/:id',
  authenticate,
  controller.updateNgo
);

// Delete NGO (admin only)
router.delete(
  '/:id',
  authenticate,
  allowRoles(['admin']),
  controller.deleteNgo
);

module.exports = router;
// Delete NGO (soft delete)
// DELETE /ngos/:id