const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const authModel = require('./auth.model');
const rolesModel = require('../roles/roles.model');

const eventBus = require('../../events');
const EVENT_TYPES = require('../../events/eventTypes');

async function registerUser({ name, email, password, role }) {
  const existing = await authModel.findUserByEmail(email);
  if (existing) {
    throw new Error('Email already in use');
  }

  let finalRole = role;
  if (role.toLowerCase() === 'ngo') {
    finalRole = 'ngo_admin';
  }

  const roleId = await rolesModel.getRoleIdByName(finalRole);
  if (!roleId) {
    throw new Error(`Invalid role specified: ${role}`);
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const status = role === 'beneficiary' ? 'PENDING' : 'ACTIVE';
  // IMPORTANT: tests expect active users
  const user = await authModel.createUser({
    name,
    email,
    password_hash: hashedPassword,
    status: status
  });


  // await authModel.assignRoleToUser(user.id, roleId);

  const roleInsert = await authModel.assignRoleToUser(user.id, roleId);
  if (roleInsert.rowCount === 0) {
    throw new Error('Failed to assign role');
  }

  if (role === 'beneficiary') {
    await authModel.createBeneficiaryProfile({
      user_id: user.id,
      name
    });
  }

  return {
    message: 'User registered successfully',
    user
  };
}

async function loginUser({ email, password }) {
  const user = await authModel.findUserByEmail(email);

  if (!user) {
    throw new Error('Invalid email or password');
  }

  if (user.is_blocked) {
    throw new Error('Account is temporarily locked due to multiple failed login attempts. Please try again later.');
  }
  if (user.status !== 'ACTIVE') {
    throw new Error('User not active');
  }

  const validPassword = await bcrypt.compare(password, user.password_hash);

  if (!validPassword) {
    await authModel.logSecurityEvent(user.id, 'FAILED_LOGIN');

    const attempts = await authModel.increaseFailedAttempts(user.id);

    //     // 🔥 Emit event here
    // eventBus.emit('user.login.failed', {
    //   user_id: user.id,
    //   failed_attempts: attempts,
    //   ip_address // make sure this is passed into loginUser
    // });


    if (attempts >= 5) {
      await authModel.blockUser(user.id);
      await authModel.logSecurityEvent(user.id, 'ACCOUNT_LOCKED');
    }

    throw new Error('Invalid email or password');
  }

  await authModel.resetLoginAttempts(user.id);
  await authModel.logSecurityEvent(user.id, 'SUCCESSFUL_LOGIN');

  // IMPORTANT FIX: use DB joined role (NOT separate function)
  const role = await rolesModel.getUserRole(user.id);
  const token = jwt.sign(
    {
      id: user.id,
      email: user.email,
      role,
      ngo_id: user.ngo_id
    },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

  return {
    message: 'Login successful',
    token,
    user: {
      id: user.id,
      email: user.email,
      role: role
    }
  };

}

module.exports = {
  registerUser,
  loginUser
};
