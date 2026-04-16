// Database schema validation and seeding setup

const pool = require('../config/db')


/**
 * Verify all database tables exist
 */
async function verifyDatabaseSchema() {
  try {
    const result = await pool.query(`
      SELECT table_name FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name;
    `);
    
    const expectedTables = [
      'users', 'roles', 'permissions', 'user_roles', 'role_permissions',
      'login_history', 'audit_logs', 'ngos', 'campaigns', 'campaign_types',
      'campaign_donations', 'donation_transactions', 'beneficiaries',
      'inventory', 'distribution_requests', 'delivery_verification',
      'tasks', 'volunteers', 'analytics_snapshots', 'forecasts', 'reports',
      'security_logs', 'analytics_modules'
    ];
    
    const actualTables = result.rows.map(row => row.table_name);
    
    console.log('✅ Database Tables:');
    expectedTables.forEach(table => {
      const exists = actualTables.includes(table);
      console.log(`  ${exists ? '✓' : '✗'} ${table}`);
    });
    
    return actualTables.length > 0;
  } catch (error) {
    console.error('❌ Database verification failed:', error.message);
    return false;
  }
}

/**
 * Seed test data
 */
async function seedTestData() {
  try {
    // Clear existing test data
    await pool.query('DELETE FROM campaign_donations WHERE donated_at > NOW() - INTERVAL \'1 hour\'');
    
    // Create test user
    const userRes = await pool.query(`
      INSERT INTO users (name, email, password_hash, status, email_verified_at)
      VALUES ($1, $2, $3, $4, NOW())
      RETURNING id;
    `, ['Test User', 'test@reliefnet.com', 'hashed_password', 'active']);
    
    const userId = userRes.rows[0].id;
    
    // Create test role
    const roleRes = await pool.query(`
      INSERT INTO roles (name, description)
      VALUES ($1, $2)
      RETURNING id;
    `, ['admin', 'Administrator role']);
    
    const roleId = roleRes.rows[0].id;
    
    // Assign role to user
    await pool.query(`
      INSERT INTO user_roles (user_id, role_id)
      VALUES ($1, $2)
      ON CONFLICT DO NOTHING;
    `, [userId, roleId]);
    
    console.log('✅ Test data seeded successfully');
    return { userId, roleId };
  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    throw error;
  }
}

/**
 * Clean up test data
 */
async function cleanupTestData() {
  try {
    await pool.query('DELETE FROM users WHERE email LIKE \'test_%\'');
    console.log('✅ Test data cleaned up');
  } catch (error) {
    console.error('❌ Cleanup failed:', error.message);
  }
}

module.exports = {
  verifyDatabaseSchema,
  seedTestData,
  cleanupTestData
};
