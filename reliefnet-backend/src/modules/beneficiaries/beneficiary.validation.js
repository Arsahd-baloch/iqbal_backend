const { createError } = require('../../utils/httpError');

exports.validateBeneficiary = (data) => {
  if (!data.name) throw createError('Name required', 400);
  if (!data.address) throw createError('Address required', 400);

  if (data.age && (data.age < 0 || data.age > 120)) {
    throw createError('Invalid age', 400);
  }
};