const express = require('express');
const router = express.Router();
const { createRole, assignRole } = require('./roles.controller');

router.post('/create', createRole);
router.post('/assign', assignRole);

module.exports = router;

// User Roles
// Assign role
// POST /users/:id/roles
// Remove role
// DELETE /users/:id/roles/:roleId
// 🛡️ ROLES & PERMISSIONS
// Roles
// GET /roles
// POST /roles
// PATCH /roles/:id
// DELETE /roles/:id
// Permissions
// GET /permissions
// POST /permissions
// Assign permissions to role
// POST /roles/:roleId/permissions