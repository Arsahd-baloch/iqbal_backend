const db = require("../../config/db");

exports.create = async (data) => {
  const { rows } = await db.query(
    `INSERT INTO campaign_donations 
     (campaign_id, donor_id, donation_type, amount, quantity, donor_name, donor_email, message, status)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
     RETURNING *`,
    [data.campaign_id, data.donor_id, data.donation_type, data.amount, data.quantity, data.donor_name, data.donor_email, data.message, data.status]
  );
  return rows[0];
};

exports.findById = async (id) => {
  const { rows } = await db.query(
    "SELECT * FROM campaign_donations WHERE id=$1",
    [id]
  );
  return rows[0];
};

exports.findAll = async (filters = {}) => {
  let q = `SELECT * FROM campaign_donations WHERE 1=1`;
  let v = [];

  if (filters.campaign_id) {
    v.push(filters.campaign_id);
    q += ` AND campaign_id=$${v.length}`;
  }

  if (filters.status) {
    v.push(filters.status);
    q += ` AND status=$${v.length}`;
  }

  if (filters.donor_id) {
    v.push(filters.donor_id);
    q += ` AND donor_id=$${v.length}`;
  }

  const { rows } = await db.query(q, v);
  return rows;
};

exports.updateStatus = async (id, status, client = db) => {
  const { rows } = await client.query(
    `UPDATE campaign_donations SET status=$1 WHERE id=$2 RETURNING *`,
    [status, id]
  );
  return rows[0];
};

exports.verify = async (id, data) => {
  const { rows } = await db.query(
    `UPDATE campaign_donations 
     SET status=$1, verified_by=$2, verified_at=$3 
     WHERE id=$4 RETURNING *`,
    [data.status, data.verified_by, data.verified_at, id]
  );
  return rows[0];
};