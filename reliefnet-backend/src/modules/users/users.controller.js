const usersService = require('./users.service');

async function getAllUsers(req, res) {
  try {
    const users = await usersService.getAllUsers();
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function getUserById(req, res) {
  try {
    const user = await usersService.getUserById(req.params.id);
    res.json(user);
  } catch (err) {
    const status = err.message === 'User not found' ? 404 : 500;
    res.status(status).json({ error: err.message });
  }
}

async function updateUser(req, res) {
  try {
    const updated = await usersService.updateUser(req.params.id, req.body);
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

async function deleteUser(req, res) {
  try {
    await usersService.deleteUser(req.params.id);
    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

async function changeStatus(req, res) {
  try {
    const result = await usersService.changeStatus(
      req.params.id,
      req.body.status
    );
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

async function blockUser(req, res) {
  try {
    const result = await usersService.blockUser(req.params.id);
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

async function unblockUser(req, res) {
  try {
    const result = await usersService.unblockUser(req.params.id);
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

module.exports = {
  blockUser,
  unblockUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  changeStatus
};