const jwt = require('jsonwebtoken');


// =========================
// AUTH MIDDLEWARE
// =========================
function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: "No token provided" });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (!decoded.id) {
      return res.status(401).json({ error: "Invalid token payload" });
    }

    req.user = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role,
      ngo_id: decoded.ngo_id
    };

    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}


// =========================
// ROLE MIDDLEWARE
// =========================
function allowRoles(allowedRoles = []) {
  const normalizedRoles = allowedRoles.map((role) => String(role).toLowerCase());

  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return res.status(403).json({ error: 'Access forbidden' });
    }

    if (!normalizedRoles.includes(String(req.user.role).toLowerCase())) {
      return res.status(403).json({ error: 'You do not have permission' });
    }

    next();
  };
}


// =========================
// OWNERSHIP MIDDLEWARE
// =========================
function ownershipOrAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (String(req.user.role).toLowerCase() === 'admin') return next();

  if (String(req.user.id) !== String(req.params.id)) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  next();
}


// =========================
// OPTIONAL AUTH MIDDLEWARE
// =========================
function optionalAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      // No token provided - that's OK, just continue without user
      return next();
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.id) {
      req.user = {
        id: decoded.id,
        email: decoded.email,
        role: decoded.role
      };
    }

    next();
  } catch (err) {
    // Invalid token - don't authenticate, but allow unauthenticated access
    next();
  }
}


// =========================
// EXPORTS (SAFE)
// =========================
module.exports = {
  authenticate,
  allowRoles,
  ownershipOrAdmin,
  optionalAuth
};