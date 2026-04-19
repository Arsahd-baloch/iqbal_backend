const Volunteer = require('./volunteers.model');

// CREATE
const createVolunteer = async (data) => {
  return await Volunteer.createVolunteer(data);
};

// GET
const getVolunteer = async (id) => {
  const volunteer = await Volunteer.getVolunteerById(id);
  if (!volunteer) throw new Error('Volunteer not found');
  return volunteer;
};

// UPDATE
const updateVolunteer = async (id, data) => {
  const updated = await Volunteer.updateVolunteer(id, data);
  if (!updated) throw new Error('Volunteer not found');
  return updated;
};

// ASSIGN TASK
const assignTask = async (volunteer_id, task_id) => {
  return await Volunteer.assignTask(volunteer_id, task_id);
};

// GET TASKS
const getTasks = async (volunteer_id) => {
  return await Volunteer.getVolunteerTasks(volunteer_id);
};

// DELETE TASK
const deleteTask = async (volunteer_id, task_id) => {
  return await Volunteer.deleteVolunteerTask(volunteer_id, task_id);
};

module.exports = {
  createVolunteer,
  getVolunteer,
  updateVolunteer,
  assignTask,
  getTasks,
  deleteTask
};