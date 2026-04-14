const express = require('express');
const router = express.Router();
const { createRole, assignRole } = require('./roles.controller');

router.post('/create', createRole);
router.post('/assign', assignRole);

module.exports = router;