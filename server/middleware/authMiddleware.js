const jwt = require('jsonwebtoken');

function authRequired(req, res, next) {
  const token = req.cookies?.token;
  if (!token) return res.status(401).json({ success: false, message: 'Authentication required' });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET || 'development-only-secret-change-me');
    next();
  } catch (error) {
    res.clearCookie('token');
    return res.status(401).json({ success: false, message: 'Session is invalid or expired' });
  }
}

function roleRequired(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }
    next();
  };
}

module.exports = { authRequired, roleRequired };
