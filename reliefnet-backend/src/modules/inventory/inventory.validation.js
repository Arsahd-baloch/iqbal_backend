const { createError } = require('../../utils/httpError');

exports.validateItem = (data) => {
  if (!data.item_name) throw createError('Item name required', 400);
  if (!data.quantity || data.quantity <= 0)
    throw createError('Quantity must be positive', 400);
};