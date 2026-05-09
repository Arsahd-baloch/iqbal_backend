// models/generalDonation.model.js
const db = require('../../config/db');

const GeneralDonation = {

  // Create donation
  create: async (data) => {
    const { donor_id, donor_name, donor_email, donor_phone,
      donation_type, amount, quantity, message,
      payment_reference, proof_image } = data;

    const result = await db.query(
      `INSERT INTO general_donations 
        (donor_id, donor_name, donor_email, donor_phone,
         donation_type, amount, quantity, message,
         payment_reference, proof_image)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
       RETURNING *`,
      [donor_id, donor_name, donor_email, donor_phone,
       donation_type, amount, quantity, message,
       payment_reference, proof_image]
    );
    return result.rows[0];
  },

  // Get all donations (admin)
  findAll: async () => {
    const result = await db.query(
      `SELECT gd.*, u.name AS donor_user_name
       FROM active_general_donations gd
       LEFT JOIN users u ON gd.donor_id = u.id
       ORDER BY gd.donated_at DESC`
    );
    return result.rows;
  },

  // Get single donation
  findById: async (id) => {
    const result = await db.query(
      `SELECT gd.*, u.name AS donor_user_name
       FROM active_general_donations gd
       LEFT JOIN users u ON gd.donor_id = u.id
       WHERE gd.id = $1`,
      [id]
    );
    return result.rows[0];
  },

  // Get donations by logged in donor
  findByDonorId: async (donor_id) => {
    const result = await db.query(
      `SELECT * FROM active_general_donations
       WHERE donor_id = $1
       ORDER BY donated_at DESC`,
      [donor_id]
    );
    return result.rows;
  },

  // Soft delete
  softDelete: async (id) => {
    const result = await db.query(
      `UPDATE general_donations SET deleted_at = now()
       WHERE id = $1 RETURNING *`,
      [id]
    );
    return result.rows[0];
  },
};

module.exports = GeneralDonation;