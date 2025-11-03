module.exports = function(allowed = []) {
  return (req, res, next) => {
    const user = req.user;
    if (!user) return res.status(401).json({ message: 'Unauthorized' });
    if (allowed.includes(user.role) || allowed.length === 0) return next();
    return res.status(403).json({ message: 'Forbidden' });
  }
}
