const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { insertUser, getUserByEmail } = require('./users.model');

const SALT_ROUNDS = 10;
const JWT_SECRET = process.env.JWT_SECRET || 'your_secret_key';

// Register user
async function createUser({ name, email, password }) {
  // Check if user already exists
  const existingUser = await getUserByEmail(email);
  if (existingUser) {
    throw new Error('User already exists');
  }

  // Hash password
  const password_hash = await bcrypt.hash(password, SALT_ROUNDS);

  // Insert user
  const user = await insertUser({ name, email, password_hash });

  return user;
}

// Login user
async function authenticateUser({ email, password }) {
  // Check if user exists
  const user = await getUserByEmail(email);
  if (!user) {
    throw new Error('Invalid email or password');
  }

  // Compare password
  const isMatch = await bcrypt.compare(password, user.password_hash);
  if (!isMatch) {
    throw new Error('Invalid email or password');
  }

  // Optional: check status
  if (user.status !== 'active') {
    throw new Error('User is not active');
  }

  // Generate JWT
  const token = jwt.sign(
    { id: user.id, email: user.email },
    JWT_SECRET,
    { expiresIn: '1d' }
  );

  return token;
}

module.exports = {
  createUser,
  authenticateUser,
};