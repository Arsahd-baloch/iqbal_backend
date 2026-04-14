function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    const userRoles = req.user.roles; // set after login, you can fetch from DB
    const hasRole = userRoles.some(r => allowedRoles.includes(r));
    if (!hasRole) return res.sendStatus(403);
    next();
  };
}

module.exports = { authorizeRoles };