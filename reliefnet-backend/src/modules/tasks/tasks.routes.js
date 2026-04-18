const express = require('express');
const router = express.Router();
const { createTask } = require('./tasks.controller');

router.post('/create', createTask);

module.exports = router;


// 📝 TASKS
// Create task
// POST /tasks
// Get tasks
// GET /tasks?campaign_id=1&status=PENDING
// Get task details
// GET /tasks/:id
// Update task
// PATCH /tasks/:id
// Delete task
// DELETE /tasks/:id