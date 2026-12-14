const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect, wrap } = require('../middleware/auth');

const sign = (u) => jwt.sign({ id: u._id }, process.env.JWT_SECRET || 'dev_secret', { expiresIn: '30d' });
const pub = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role });

// Pilgrim sign-up (staff accounts are created by the admin / seed script)
router.post('/register', wrap(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ message: 'Name, email/phone and password are required' });
  if (password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });
  if (await User.findOne({ email: email.toLowerCase() })) return res.status(409).json({ message: 'Account already exists' });
  const u = await User.create({ name, email, password: await bcrypt.hash(password, 10), role: 'pilgrim' });
  res.status(201).json({ token: sign(u), user: pub(u) });
}));

router.post('/login', wrap(async (req, res) => {
  const { email, password, role } = req.body;
  const u = await User.findOne({ email: String(email || '').toLowerCase() });
  if (!u || !(await bcrypt.compare(password || '', u.password))) return res.status(401).json({ message: 'Invalid credentials' });
  if (!u.active) return res.status(403).json({ message: 'Account deactivated' });
  if (role && u.role !== role) return res.status(403).json({ message: `This account is not a ${role} account` });
  res.json({ token: sign(u), user: pub(u) });
}));

router.get('/me', protect, (req, res) => res.json({ user: pub(req.user) }));
module.exports = router;
