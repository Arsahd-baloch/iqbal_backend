const { addTask } = require('./tasks.service');

async function createTask(req, res) {
  try {
    const task = await addTask(req.body);
    res.status(201).json(task);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

module.exports = { createTask };