const jwt = require('jsonwebtoken');
const User = require('../models/User');
const getUser = async (req) => {
  const h = req.headers.authorization || '';
  if (!h.startsWith('Bearer ')) return null;
  try {
    const d = jwt.verify(h.slice(7), process.env.JWT_SECRET || 'dev_secret');
    return await User.findById(d.id).select('-password');
  } catch { return null; }
};
// Guests (pilgrims without login) are allowed on a few endpoints
exports.optionalAuth = async (req, res, next) => { req.user = await getUser(req); next(); };
exports.protect = async (req, res, next) => {
  const u = await getUser(req);
  if (!u || !u.active) return res.status(401).json({ message: 'Not authorized' });
  req.user = u; next();
};
exports.allow = (...roles) => (req, res, next) =>
  roles.includes(req.user.role) ? next() : res.status(403).json({ message: 'Forbidden for your role' });
exports.wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
