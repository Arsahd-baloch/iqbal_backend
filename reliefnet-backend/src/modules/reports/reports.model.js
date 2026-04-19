const db = require('../../config/db');

// ================= INSERT REPORT =================
const insertReport = async (data) => {
  const {
    report_type,
    filters,
    generated_by,
    data_json
  } = data;

  const result = await db.query(
    `
    INSERT INTO reports (
      report_type,
      filters,
      generated_by,
      data_json
    )
    VALUES ($1, $2, $3, $4)
    RETURNING *
    `,
    [
      report_type,
      filters || {},
      generated_by,
      data_json || {}
    ]
  );

  return result.rows[0];
};

// ================= LIST REPORTS =================
const getReports = async ({ limit, offset, report_type }) => {
  const values = [];
  let idx = 1;

  let query = `
    SELECT *
    FROM reports
    WHERE 1=1
  `;

  if (report_type) {
    query += ` AND report_type = $${idx++}`;
    values.push(report_type);
  }

  query += ` ORDER BY generated_at DESC`;

  if (limit) {
    query += ` LIMIT $${idx++}`;
    values.push(limit);
  }

  if (offset !== undefined) {
    query += ` OFFSET $${idx++}`;
    values.push(offset);
  }

  const result = await db.query(query, values);
  return result.rows;
};

// ================= COUNT REPORTS =================
const countReports = async ({ report_type }) => {
  const values = [];
  let idx = 1;

  let query = `
    SELECT COUNT(*) FROM reports
    WHERE 1=1
  `;

  if (report_type) {
    query += ` AND report_type = $${idx++}`;
    values.push(report_type);
  }

  const result = await db.query(query, values);
  return parseInt(result.rows[0].count, 10);
};

// ================= GET BY ID =================
const getReportById = async (id) => {
  const result = await db.query(
    `
    SELECT *
    FROM reports
    WHERE id = $1
    `,
    [id]
  );

  return result.rows[0];
};

module.exports = {
  insertReport,
  getReports,
  countReports,
  getReportById
};