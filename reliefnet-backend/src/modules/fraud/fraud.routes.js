const express = require('express');
const router = express.Router();
const { checkSuspiciousLogins } = require('./fraud.controller');

router.get('/check-logins', checkSuspiciousLogins);

module.exports = router;