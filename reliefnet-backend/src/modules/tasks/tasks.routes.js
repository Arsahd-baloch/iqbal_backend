const express = require('express');
const router = express.Router();

const TaskController = require('./tasks.controller');
const {authenticate} = require('../../middleware/auth.middleware');

// ================= CREATE =================
router.post('/', authenticate, TaskController.createTask);

// ================= LIST =================
router.get('/', authenticate, TaskController.getTasks);

// ================= GET BY ID =================
router.get('/:id', authenticate, TaskController.getTaskById);

// ================= UPDATE =================
router.patch('/:id', authenticate, TaskController.updateTask);

// ================= DELETE =================
router.delete('/:id', authenticate, TaskController.deleteTask);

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