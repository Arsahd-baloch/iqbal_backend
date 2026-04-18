function ownershipOrAdmin(req, res, next) {
  if (req.user.role === 'ADMIN') return next();

  if (req.user.id !== parseInt(req.params.id)) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  next();
}

module.exports = ownershipOrAdmin;