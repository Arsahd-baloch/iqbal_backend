const pool = require('../../config/db');

// ================= CREATE =================
const createVolunteer = async (data) => {
  const { user_id, skills, availability } = data;

  const result = await pool.query(
    `INSERT INTO volunteers (user_id, skills, availability)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [user_id, skills, availability]
  );

  return result.rows[0];
};

// ================= GET BY ID =================
const getVolunteerById = async (id) => {
  const result = await pool.query(
    `SELECT * FROM volunteers WHERE id = $1 AND deleted_at IS NULL`,
    [id]
  );

  return result.rows[0];
};

// ================= UPDATE =================
const updateVolunteer = async (id, data) => {
  const { skills, availability } = data;

  const result = await pool.query(
    `UPDATE volunteers
     SET skills = COALESCE($1, skills),
         availability = COALESCE($2, availability)
     WHERE id = $3
     RETURNING *`,
    [skills, availability, id]
  );

  return result.rows[0];
};

// ================= TASK ASSIGN =================
const assignTask = async (volunteer_id, task_id) => {
  const result = await pool.query(
    `INSERT INTO volunteer_tasks (volunteer_id, task_id)
     VALUES ($1, $2)
     RETURNING *`,
    [volunteer_id, task_id]
  );

  return result.rows[0];
};

// ================= GET TASKS =================
const getVolunteerTasks = async (volunteer_id) => {
  const result = await pool.query(
    `SELECT vt.*, t.*
     FROM volunteer_tasks vt
     JOIN tasks t ON t.id = vt.task_id
     WHERE vt.volunteer_id = $1`,
    [volunteer_id]
  );

  return result.rows;
};

// ================= DELETE TASK =================
const deleteVolunteerTask = async (volunteer_id, task_id) => {
  await pool.query(
    `DELETE FROM volunteer_tasks
     WHERE volunteer_id = $1 AND task_id = $2`,
    [volunteer_id, task_id]
  );

  return true;
};

module.exports = {
  createVolunteer,
  getVolunteerById,
  updateVolunteer,
  assignTask,
  getVolunteerTasks,
  deleteVolunteerTask
};