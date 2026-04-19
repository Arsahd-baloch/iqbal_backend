// users.service.js
const usersModel = require('./users.model');

async function getAllUsers() {
  return await usersModel.findAllUsers();
}

async function getUserById(id) {
  const user = await usersModel.findUserById(id);
  if (!user) throw new Error('User not found');
  return user;
}

async function updateUser(id, data) {
  const updated = await usersModel.updateUser(id, data);

  if (!updated) {
    throw new Error('User not found');
  }

  return updated;
}

async function deleteUser(id) {
  const deleted = await usersModel.softDeleteUser(id);

  if (!deleted) {
    throw new Error('User not found');
  }

  return deleted;
}
async function changeStatus(id, status) {
  const allowed = ['ACTIVE', 'PENDING', 'SUSPENDED', 'DELETED'];

  if (!allowed.includes(status)) {
    throw new Error('Invalid status');
  }

  return await usersModel.updateUserStatus(id, status);
}

async function blockUser(id) {
  const result = await usersModel.blockUser(id);

  if (!result?.rows?.length) {
    throw new Error('User not found');
  }

  return result.rows[0];
}

async function unblockUser(id) {
  const result = await usersModel.updateUserStatus(id, 'ACTIVE');

  if (!result) {
    throw new Error('User not found');
  }

  return result;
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