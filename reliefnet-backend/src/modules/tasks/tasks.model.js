const pool = require('../../config/db');

// ================= CREATE =================
const createTask = async (data) => {
  const { campaign_id, description, start_time, end_time, created_by } = data;

  const result = await pool.query(
    `INSERT INTO tasks (
        campaign_id,
        description,
        start_time,
        end_time,
        created_by
     )
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [campaign_id, description, start_time, end_time, created_by]
  );

  return result.rows[0];
};

// ================= GET BY ID =================
const getTaskById = async (id) => {
  const result = await pool.query(
    `SELECT * FROM tasks
     WHERE id = $1 AND deleted_at IS NULL`,
    [id]
  );

  return result.rows[0];
};

// ================= LIST (FILTERS) =================
const getTasks = async (filters) => {
  const { campaign_id, status } = filters;

  let query = `
    SELECT * FROM tasks
    WHERE deleted_at IS NULL
  `;

  const values = [];
  let i = 1;

  if (campaign_id) {
    query += ` AND campaign_id = $${i++}`;
    values.push(campaign_id);
  }

  if (status) {
    query += ` AND status = $${i++}`;
    values.push(status);
  }

  query += ` ORDER BY created_at DESC`;

  const result = await pool.query(query, values);
  return result.rows;
};

// ================= UPDATE =================
const updateTask = async (id, data) => {
  const { description, start_time, end_time, status } = data;

  const result = await pool.query(
    `UPDATE tasks
     SET
        description = COALESCE($1, description),
        start_time = COALESCE($2, start_time),
        end_time = COALESCE($3, end_time),
        status = COALESCE($4, status),
        updated_at = NOW()
     WHERE id = $5 AND deleted_at IS NULL
     RETURNING *`,
    [description, start_time, end_time, status, id]
  );

  return result.rows[0];
};

// ================= DELETE (SOFT) =================
const deleteTask = async (id) => {
  const result = await pool.query(
    `UPDATE tasks
     SET deleted_at = NOW()
     WHERE id = $1
     RETURNING *`,
    [id]
  );

  return result.rows[0];
};

module.exports = {
  createTask,
  getTaskById,
  getTasks,
  updateTask,
  deleteTask
};