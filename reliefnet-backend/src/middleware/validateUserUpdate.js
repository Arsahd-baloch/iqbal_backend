const validateUserUpdate = (req, res, next) => {
  const { email, name } = req.body;

  if (!email && !name) {
    return res.status(400).json({ error: 'Nothing to update' });
  }

  next();
};