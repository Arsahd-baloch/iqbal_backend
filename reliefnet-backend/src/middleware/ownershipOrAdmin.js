function ownershipOrAdmin(req, res, next) {
  if (String(req.user.role).toLowerCase() === 'admin') return next();

  if (req.user.id !== parseInt(req.params.id)) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  next();
}

module.exports = ownershipOrAdmin;