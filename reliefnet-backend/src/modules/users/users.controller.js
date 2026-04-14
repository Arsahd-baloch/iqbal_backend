const { createUser } = require('./users.service');
const { authenticateUser } = require('./users.service');

async function registerUser(req, res) {
  try {
    const user = await createUser(req.body);
    res.status(201).json(user);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: err.message });
  }
}



async function loginUser(req, res) {
  try {
    const token = await authenticateUser(req.body);
    res.status(200).json({ token });
  } catch (err) {
    res.status(401).json({ error: err.message });
  }
}

module.exports = { registerUser, loginUser };
