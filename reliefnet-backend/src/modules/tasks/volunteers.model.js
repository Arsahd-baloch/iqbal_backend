const pool = require('../../config/db');

async function insertVolunteer({ user_id, skills, availability }) {

  const result = await pool.query(
    `INSERT INTO volunteers
     (user_id, skills, availability)
     VALUES ($1,$2,$3)
     RETURNING id, user_id`,
    [user_id, skills, availability]
  );

  return result.rows[0];
}

async function assignTaskToVolunteer(userId, taskId) {
  await pool.query(
    `UPDATE volunteers
     SET assigned_task_id = $1
     WHERE user_id = $2`,
    [taskId, userId]
  );
}

async function updateTaskStatus(taskId) {
  await pool.query(
    `UPDATE tasks
     SET status = 'IN_PROGRESS'
     WHERE id = $1`,
    [taskId]
  );
}

module.exports = {
  insertVolunteer,
  assignTaskToVolunteer,
  updateTaskStatus
};