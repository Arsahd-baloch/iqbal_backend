const Task = require('./tasks.model');

// CREATE
const createTask = async (data) => {
  return await Task.createTask(data);
};

// GET ONE
const getTaskById = async (id) => {
  const task = await Task.getTaskById(id);
  if (!task) throw new Error('Task not found');
  return task;
};

// LIST
const getTasks = async (filters) => {
  return await Task.getTasks(filters);
};

// UPDATE
const updateTask = async (id, data) => {
  const task = await Task.updateTask(id, data);
  if (!task) throw new Error('Task not found');
  return task;
};

// DELETE
const deleteTask = async (id) => {
  const task = await Task.deleteTask(id);
  if (!task) throw new Error('Task not found');
  return task;
};

module.exports = {
  createTask,
  getTaskById,
  getTasks,
  updateTask,
  deleteTask
};