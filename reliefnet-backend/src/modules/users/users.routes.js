const express = require('express');
const router = express.Router();

const usersController = require('./users.controller');
const authMiddleware = require('../../middleware/auth.middleware');
const roleMiddleware = require('../../middleware/authoirzeRole');
const ownershipOrAdmin = require('../../middleware/ownershipOrAdmin');

// Admin only
router.get(
  '/',
  authMiddleware,
  roleMiddleware(['ADMIN']),
  usersController.getAllUsers
);

router.patch(
  '/:id/status',
  authMiddleware,
  roleMiddleware(['ADMIN']),
  usersController.changeStatus
);

router.delete(
  '/:id',
  authMiddleware,
  roleMiddleware(['ADMIN']),
  usersController.deleteUser
);

// Self or Admin
router.get(
  '/:id',
  authMiddleware,
  ownershipOrAdmin,
  usersController.getUserById
);

router.patch(
  '/:id',
  authMiddleware,
  ownershipOrAdmin,
  usersController.updateUser
);

module.exports = router;