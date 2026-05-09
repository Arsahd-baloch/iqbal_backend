const db = require('../../config/db');

const Claim = {

  // Beneficiary creates claim
  create: async (data) => {
    const { beneficiary_id, general_donation_id, item_id, quantity } = data;

    const result = await db.query(
      `INSERT INTO distribution_requests
        (beneficiary_id, general_donation_id, item_id, quantity, status)
       VALUES ($1, $2, $3, $4, 'PENDING')
       RETURNING *`,
      [beneficiary_id, general_donation_id, item_id, quantity]
    );
    return result.rows[0];
  },

  // Get all claims for a donation (donor views)
  findByDonationId: async (general_donation_id) => {
    const result = await db.query(
      `SELECT 
          dr.*,
          b.name         AS beneficiary_name,
          b.address      AS beneficiary_address,
          b.phone        AS beneficiary_phone,
          b.verification_status AS beneficiary_verified,
          i.item_name,
          i.unit
       FROM distribution_requests dr
       JOIN beneficiaries b ON dr.beneficiary_id = b.id
       LEFT JOIN inventory i ON dr.item_id = i.id
       WHERE dr.general_donation_id = $1
       ORDER BY dr.request_date DESC`,
      [general_donation_id]
    );
    return result.rows;
  },

  // Get single claim
  findById: async (id) => {
    const result = await db.query(
      `SELECT dr.*, gd.donor_id
       FROM distribution_requests dr
       JOIN general_donations gd ON dr.general_donation_id = gd.id
       WHERE dr.id = $1`,
      [id]
    );
    return result.rows[0];
  },

  // Get claims by beneficiary
  findByBeneficiaryId: async (beneficiary_id) => {
    const result = await db.query(
      `SELECT 
          dr.*,
          gd.donor_name,
          gd.donor_email,
          gd.donation_type,
          gd.amount,
          gd.quantity AS donation_quantity,
          i.item_name
       FROM distribution_requests dr
       JOIN general_donations gd ON dr.general_donation_id = gd.id
       LEFT JOIN inventory i ON dr.item_id = i.id
       WHERE dr.beneficiary_id = $1
       ORDER BY dr.request_date DESC`,
      [beneficiary_id]
    );
    return result.rows;
  },

  // Donor reviews claim (approve/reject)
  review: async (id, data) => {
    const { status, donor_review_note, approved_by } = data;

    const result = await db.query(
      `UPDATE distribution_requests SET
          status             = $1,
          donor_review_note  = $2,
          reviewed_by_donor  = true,
          donor_reviewed_at  = now(),
          approved_by        = $3,
          approved_at        = now()
       WHERE id = $4
       RETURNING *`,
      [status, donor_review_note, approved_by, id]
    );
    return result.rows[0];
  },
};

module.exports = Claim;