const authService = require('./auth.service');
const authModel = require('./auth.model');
const rolesModel = require('../roles/roles.model');

async function registerUser(req, res) {
  try {
    console.log("BODY RECEIVED:", req.body);
    const result = await authService.registerUser(req.body);
    console.log("result",result);
    return res.status(201).json(result);
  } catch (err) {
    console.error("REGISTER ERROR:", err.message);
    //added mesggae
    return res.status(400).json({ error: err.message });
  }
}

async function loginUser(req, res) {
  try {
    const result = await authService.loginUser(req.body);
    return res.status(200).json(result);
  } catch (err) {
    return res.status(401).json({ error: err.message });
  }
}
async function getMe(req, res) {
  try {
    const userId = req.user.id;

    // 1. fetch user from DB (NOT JWT)
    const user = await authModel.findUserById(userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // 2. fetch role from DB (source of truth)
    const role = await rolesModel.getUserRole(userId);

    // 3. return clean response
    return res.status(200).json({
      id: user.id,
      email: user.email,
      role: role || null
    });

  } catch (err) {
    console.error('GET /me error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
module.exports = {
  registerUser,
  loginUser,
  getMe
};
