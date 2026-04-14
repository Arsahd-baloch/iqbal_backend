const {
  insertVolunteer,
  assignTaskToVolunteer,
  updateTaskStatus
} = require('./volunteers.model');

async function createVolunteer(data) {
  return await insertVolunteer(data);
}

async function assignVolunteer({ user_id, task_id }) {

  await assignTaskToVolunteer(user_id, task_id);

  // update task status to IN_PROGRESS
  await updateTaskStatus(task_id);

  return { message: 'Volunteer assigned successfully' };
}

module.exports = { createVolunteer, assignVolunteer };