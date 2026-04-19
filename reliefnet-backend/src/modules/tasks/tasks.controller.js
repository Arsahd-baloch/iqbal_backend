const TaskService = require('./tasks.service');

// CREATE
const createTask = async (req, res) => {
  try {
    const task = await TaskService.createTask({
      ...req.body,
      created_by: req.user.id
    });

    res.status(201).json({
      success: true,
      data: task
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// GET ALL (FILTERED)
const getTasks = async (req, res) => {
  try {
    const tasks = await TaskService.getTasks(req.query);

    res.json({
      success: true,
      data: tasks
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// GET BY ID
const getTaskById = async (req, res) => {
  try {
    const task = await TaskService.getTaskById(req.params.id);

    res.json({
      success: true,
      data: task
    });
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
};

// UPDATE
const updateTask = async (req, res) => {
  try {
    const task = await TaskService.updateTask(req.params.id, req.body);

    res.json({
      success: true,
      data: task
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// DELETE
const deleteTask = async (req, res) => {
  try {
    await TaskService.deleteTask(req.params.id);

    res.json({
      success: true,
      message: 'Task deleted successfully'
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask
};