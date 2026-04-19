const express = require('express');
const router = express.Router();

const usersController = require('./users.controller');
const { allowRoles, authenticate, ownershipOrAdmin } = require('../../middleware/auth.middleware');

// Admin only
router.get(
  '/',
  authenticate,
  allowRoles(['ADMIN']),
  usersController.getAllUsers
);

router.patch(
  '/:id/status',
  authenticate,
  allowRoles(['ADMIN']),
  usersController.changeStatus
);

router.delete(
  '/:id',
  authenticate,
  allowRoles(['ADMIN']),
  usersController.deleteUser
);

// Self or Admin
router.get(
  '/:id',
  authenticate,
  ownershipOrAdmin,
  usersController.getUserById
);

router.patch(
  '/:id',
  authenticate,
  ownershipOrAdmin,
  usersController.updateUser
);

module.exports = router;