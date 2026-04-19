const VolunteerService = require('./volunteers.service');

// CREATE
const createVolunteer = async (req, res) => {
  try {
    const volunteer = await VolunteerService.createVolunteer({
      user_id: req.user.id,
      ...req.body
    });

    res.status(201).json({ success: true, data: volunteer });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// GET
const getVolunteer = async (req, res) => {
  try {
    const volunteer = await VolunteerService.getVolunteer(req.params.id);
    res.json({ success: true, data: volunteer });
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
};

// UPDATE
const updateVolunteer = async (req, res) => {
  try {
    const updated = await VolunteerService.updateVolunteer(
      req.params.id,
      req.body
    );

    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// ASSIGN TASK
const assignTask = async (req, res) => {
  try {
    const result = await VolunteerService.assignTask(
      req.params.id,
      req.body.task_id
    );

    res.status(201).json({ success: true, data: result });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// GET TASKS
const getTasks = async (req, res) => {
  try {
    const tasks = await VolunteerService.getTasks(req.params.id);
    res.json({ success: true, data: tasks });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// DELETE TASK
const deleteTask = async (req, res) => {
  try {
    await VolunteerService.deleteTask(
      req.params.id,
      req.params.taskId
    );

    res.json({ success: true, message: 'Task removed' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

module.exports = {
  createVolunteer,
  getVolunteer,
  updateVolunteer,
  assignTask,
  getTasks,
  deleteTask
};