const express = require('express');
const router = express.Router();

const {
  registerVolunteer,
  assignVolunteerToTask
} = require('./volunteers.controller');

router.post('/register', registerVolunteer);
router.post('/assign', assignVolunteerToTask);

module.exports = router;