const { insertUser } = require('./users.model');
const bcrypt = require('bcrypt');
const { getUserByEmail } = require('./users.model');
const jwt = require('jsonwebtoken');



async function createUser({ name, email, password }) {
  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await insertUser({ name, email, password_hash: hashedPassword });
  return user;
}



async function authenticateUser({ email, password }) {
  const user = await getUserByEmail(email);
  if (!user) throw new Error('Invalid credentials');

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) throw new Error('Invalid credentials');

  // Create JWT
  const token = jwt.sign(
    { id: user.id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );

  return token;
}

module.exports = { createUser, authenticateUser };
