const express = require('express');
const router = express.Router();
const { registerUser } = require('./users.controller');
const { loginUser } = require('./users.controller');




router.post('/register', registerUser);
router.post('/login', loginUser);


// router.get('/profile', authenticateToken, profileController);
module.exports = router;

