const express = require('express');
const router = express.Router();

const {
  registerVolunteer,
  assignVolunteerToTask
} = require('./volunteers.controller');

router.post('/register', registerVolunteer);
router.post('/assign', assignVolunteerToTask);

module.exports = router;



// 🧑‍🤝‍🧑 VOLUNTEERS
// Volunteer profile
// POST /volunteers
// GET /volunteers/:id
// PATCH /volunteers/:id
// Assign tasks (NEW normalized model)
// POST /volunteers/:id/tasks
// GET /volunteers/:id/tasks
// DELETE /volunteers/:id/tasks/:taskId