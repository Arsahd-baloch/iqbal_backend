require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:Arshad%40171@localhost:5432/reliefnet_test'
});

async function seed() {
  try {
    // 1. Get an NGO user
    const resRole = await pool.query(`SELECT id FROM roles WHERE name = 'ngo_admin'`);
    if (resRole.rows.length === 0) {
      console.log('No ngo_admin role found. Inserting one...');
      await pool.query(`INSERT INTO roles (name, description) VALUES ('ngo_admin', 'NGO Admin')`);
    }

    const resUser = await pool.query(`
      SELECT u.id 
      FROM users u 
      JOIN user_roles ur ON ur.user_id = u.id 
      JOIN roles r ON r.id = ur.role_id 
      WHERE r.name = 'ngo_admin'
      LIMIT 1
    `);

    let ngo_id;
    if (resUser.rows.length === 0) {
      console.log('No NGO user found. Creating a dummy NGO user...');
      const userInsert = await pool.query(`
        INSERT INTO users (name, email, password_hash, status) 
        VALUES ('Dummy NGO', 'dummy_ngo@example.com', 'hashed_pass', 'ACTIVE') 
        RETURNING id
      `);
      ngo_id = userInsert.rows[0].id;
      const rRole = await pool.query(`SELECT id FROM roles WHERE name = 'ngo_admin'`);
      await pool.query(`INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2)`, [ngo_id, rRole.rows[0].id]);
    } else {
      ngo_id = resUser.rows[0].id;
    }

    let real_ngo_id;
    const checkNgo = await pool.query('SELECT id FROM ngos WHERE created_by = $1', [ngo_id]);
    if (checkNgo.rows.length === 0) {
      console.log('Inserting into ngos table...');
      const ngoInsert = await pool.query(
        `INSERT INTO ngos (name, registration_number, address, created_by, verification_status) 
         VALUES ($1, $2, $3, $4, $5) RETURNING id`, 
        ['ReliefNet Organization', 'REG-123456', 'Main Street, City', ngo_id, 'VERIFIED']
      );
      real_ngo_id = ngoInsert.rows[0].id;
    } else {
      real_ngo_id = checkNgo.rows[0].id;
    }

    console.log('Using NGO Table ID:', real_ngo_id);

    // 2. Insert Campaigns
    const campaigns = [
      {
        title: 'Provide Clean Water for Rural Sindh',
        description: 'Help us install 50 water pumps in drought-affected areas to provide safe drinking water to over 5,000 families.',
        slug: 'clean-water-sindh-' + Date.now(),
        ngo_id: real_ngo_id,
        created_by: ngo_id,
        donation_type: 'MONEY',
        goal_amount: 500000,
        goal_quantity: 0,
        status: 'ACTIVE'
      },
      {
        title: 'Emergency Medical Supplies for Flood Victims',
        description: 'Delivering life-saving medicines and first-aid kits to communities cut off by the recent devastating floods.',
        slug: 'medical-flood-' + Date.now(),
        ngo_id: real_ngo_id,
        created_by: ngo_id,
        donation_type: 'ITEMS',
        goal_amount: 0,
        goal_quantity: 1000,
        status: 'ACTIVE'
      },
      {
        title: 'Winter Clothing Drive 2026',
        description: 'Collecting warm clothes, blankets, and jackets for families facing severe winter conditions without adequate shelter.',
        slug: 'winter-clothes-' + Date.now(),
        ngo_id: real_ngo_id,
        created_by: ngo_id,
        donation_type: 'BOTH',
        goal_amount: 100000,
        goal_quantity: 500,
        status: 'ACTIVE'
      }
    ];

    for (const c of campaigns) {
      await pool.query(
        `INSERT INTO campaigns (title, description, slug, ngo_id, created_by, donation_type, goal_amount, goal_quantity, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [c.title, c.description, c.slug, c.ngo_id, c.created_by, c.donation_type, c.goal_amount, c.goal_quantity, c.status]
      );
    }

    console.log('Successfully inserted 3 sample campaigns.');

  } catch (error) {
    console.error('Error seeding campaigns:', error);
  } finally {
    await pool.end();
  }
}

seed();
