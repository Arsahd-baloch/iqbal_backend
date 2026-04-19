const ngosModel = require('./ngos.model');

// helper for consistent errors
function createError(message, statusCode = 400) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

async function createNgo(data, userId) {
  return await ngosModel.createNgo({
    ...data,
    created_by: userId
  });
}

async function getNgos(user) {
  const isAdmin = user?.role === 'admin';

  if (isAdmin) {
    return await ngosModel.findAll();
  }

  return await ngosModel.findAllVerified();
}

async function getNgoById(id, user) {
  const ngo = await ngosModel.findById(id);

  if (!ngo) {
    throw createError('NGO not found', 404);
  }

  // Optional: restrict unverified NGOs
  if (
    ngo.verification_status !== 'VERIFIED' &&
    user?.role !== 'admin'
  ) {
    throw createError('Forbidden', 403);
  }

  return ngo;
}

async function updateNgo(id, data, user) {
  const ngo = await ngosModel.findById(id);

  if (!ngo) {
    throw createError('NGO not found', 404);
  }

  // Only the owner can update AND they cannot be admin
  const isOwner = Number(ngo.created_by) === Number(user.id);

  if (!isOwner) {
    throw createError('Forbidden', 403);
  }

  return await ngosModel.updateNgo(id, data);
}

async function verifyNgo(id, status, admin) {
  const allowed = ['VERIFIED', 'REJECTED'];

  if (!allowed.includes(status)) {
    throw createError('Invalid verification status', 400);
  }

  if (admin.role !== 'admin') {
    throw createError('Forbidden', 403);
  }

  const ngo = await ngosModel.findById(id);

  if (!ngo) {
    throw createError('NGO not found', 404);
  }

  return await ngosModel.verifyNgo(id, status, admin.id);
}

async function deleteNgo(id, user) {
  const ngo = await ngosModel.findById(id);

  if (!ngo) {
    throw createError('NGO not found', 404);
  }

  if (user.role !== 'admin') {
    throw createError('Forbidden', 403);
  }

  return await ngosModel.softDeleteNgo(id);
}

module.exports = {
  createNgo,
  getNgos,
  getNgoById,
  updateNgo,
  verifyNgo,
  deleteNgo
};