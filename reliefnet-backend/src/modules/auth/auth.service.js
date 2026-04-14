const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { findUserByEmail, createUser, blockUser,increaseFailedAttempts, logSecurityEvent } = require('./auth.model');


async function registerService(data) {

  const hashedPassword = await bcrypt.hash(data.password, 10);

  const user = await createUser({
    name: data.name,
    email: data.email,
    password_hash: hashedPassword
  });

  return {
    message: 'User registered successfully',
    user
  };
}



async function loginService(data) {

  const user = await findUserByEmail(data.email);

  if (!user) throw new Error('User not found');
  if (user.is_blocked) {
  throw new Error('User is blocked. Contact admin.');
}


  const isMatch = await bcrypt.compare(data.password, user.password_hash);



  if (!isMatch) {

    await logSecurityEvent(user.id, 'FAILED_LOGIN');

    const failedAttempts = await increaseFailedAttempts(user.id);

    if (failedAttempts >= 5) {
      await blockUser(user.id);
      await logSecurityEvent(user.id, 'USER_BLOCKED');
    }

    throw new Error('Invalid password');
  }


const token = jwt.sign(
  {
    id: user.id,
    email: user.email,
    role: user.role
  },
  process.env.JWT_SECRET,
  { expiresIn: '7d' }
);

  return {
    message: 'Login successful',
    token
  };
}



module.exports = { registerService , loginService };