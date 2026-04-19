const express = require('express');
const router = express.Router();

const VolunteerController = require('./volunteers.controller');
const {authenticate} = require('../../middleware/auth.middleware');

// CREATE
router.post('/', authenticate, VolunteerController.createVolunteer);

// GET
router.get('/:id', authenticate, VolunteerController.getVolunteer);

// UPDATE
router.patch('/:id', authenticate, VolunteerController.updateVolunteer);

// TASKS
router.post('/:id/tasks', authenticate, VolunteerController.assignTask);
router.get('/:id/tasks', authenticate, VolunteerController.getTasks);
router.delete('/:id/tasks/:taskId', authenticate, VolunteerController.deleteTask);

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