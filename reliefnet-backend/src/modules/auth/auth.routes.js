const express = require('express');
const router = express.Router();
const { registerUser ,loginUser, getMe } = require('./auth.controller');
const {  authenticate } = require('../../middleware/auth.middleware');




router.post('/register', registerUser);
router.post('/login', loginUser);

router.get('/me' , authenticate , getMe);

module.exports = router;


// 🔐 AUTH & USERS
// Auth


// Register
// POST /auth/register
// Login
// POST /auth/login
// Logout
// POST /auth/logout
// Refresh token
// POST /auth/refresh
// Forgot password
// POST /auth/forgot-password
// Reset password
// POST /auth/reset-password