const router = require('express').Router();
const Place = require('../models/Place');
const Inventory = require('../models/Inventory');
const Camp = require('../models/Camp');
const Message = require('../models/Message');
const User = require('../models/User');
const Registration = require('../models/Registration');
const LostFound = require('../models/LostFound');
const Sos = require('../models/Sos');
const MedicalCase = require('../models/MedicalCase');
const { protect, allow, wrap } = require('../middleware/auth');

// Navigation places with LIVE crowd (public). Crowd = staff headcount if fresh, else estimate from recent QR check-ins.
const { live, CHECKIN_WINDOW_MS } = require('../utils/crowd');
router.get('/places', wrap(async (req, res) => {
  const q = req.query.type && req.query.type !== 'all' ? { type: req.query.type } : {};
  const places = await Place.find(q).sort('type name');
  const since = new Date(Date.now() - CHECKIN_WINDOW_MS);
  const agg = await Registration.aggregate([{ $match: { createdAt: { $gte: since } } }, { $group: { _id: '$destination', people: { $sum: '$groupSize' } } }]);
  const byDest = Object.fromEntries(agg.map((a) => [a._id, a.people]));
  res.json(places.map((p) => live(p, byDest)));
}));
// Volunteers/admin: set an exact headcount, or add/subtract with delta
router.patch('/places/:id/count', protect, allow('volunteer', 'admin'), wrap(async (req, res) => {
  const p = await Place.findById(req.params.id);
  if (!p) return res.status(404).json({ message: 'Place not found' });
  let count = req.body.count;
  if (req.body.delta != null) {
    const base = p.staffCount != null && p.staffCountAt && Date.now() - p.staffCountAt < 2 * 60 * 60 * 1000 ? p.staffCount : 0;
    count = base + Number(req.body.delta);
  }
  count = Math.max(0, Math.round(Number(count)));
  if (Number.isNaN(count)) return res.status(400).json({ message: 'Enter a valid number' });
  p.staffCount = count; p.staffCountAt = new Date();
  await p.save();
  res.json(live(p));
}));
// Admin: set the capacity of a place
router.patch('/places/:id/capacity', protect, allow('admin'), wrap(async (req, res) => {
  const cap = Math.max(0, Math.round(Number(req.body.capacity)));
  if (Number.isNaN(cap)) return res.status(400).json({ message: 'Enter a valid number' });
  res.json(live(await Place.findByIdAndUpdate(req.params.id, { capacity: cap }, { new: true })));
}));

// Medical team
router.get('/inventory', protect, allow('medical', 'admin'), wrap(async (req, res) => res.json(await Inventory.find())));
router.patch('/inventory/:id', protect, allow('medical', 'admin'), wrap(async (req, res) =>
  res.json(await Inventory.findByIdAndUpdate(req.params.id, { quantity: req.body.quantity }, { new: true }))));
router.get('/camp', protect, allow('medical', 'admin'), wrap(async (req, res) => res.json(await Camp.findOne())));

// Team chat
router.get('/messages', protect, allow('volunteer', 'admin', 'medical'), wrap(async (req, res) =>
  res.json(await Message.find().sort('createdAt').limit(200))));
router.post('/messages', protect, allow('volunteer', 'admin', 'medical'), wrap(async (req, res) => {
  if (!req.body.text) return res.status(400).json({ message: 'Message is empty' });
  res.status(201).json(await Message.create({ sender: req.user.name, role: req.user.role, text: req.body.text }));
}));

// Admin: volunteer management
router.get('/volunteers', protect, allow('admin'), wrap(async (req, res) => res.json(await User.find({ role: 'volunteer' }).select('-password'))));
router.patch('/volunteers/:id/active', protect, allow('admin'), wrap(async (req, res) =>
  res.json(await User.findByIdAndUpdate(req.params.id, { active: !!req.body.active }, { new: true }).select('-password'))));

// Dashboard numbers for admin / volunteer / medical
router.get('/stats', protect, allow('admin', 'volunteer', 'medical'), wrap(async (req, res) => {
  const [regs, pilgrimsAgg, lostFound, medical, totalUsers, volunteers, medicalStaff, resolvedSOS, pendingSOS, myTasks, recent] = await Promise.all([
    Registration.countDocuments(),
    Registration.aggregate([{ $group: { _id: null, n: { $sum: '$groupSize' } } }]),
    LostFound.countDocuments(),
    MedicalCase.countDocuments(),
    User.countDocuments(),
    User.countDocuments({ role: 'volunteer' }),
    User.countDocuments({ role: 'medical' }),
    Sos.countDocuments({ status: 'resolved' }),
    Sos.countDocuments({ status: 'pending' }),
    Sos.countDocuments({ assignedTo: req.user._id, status: { $ne: 'resolved' } }),
    Registration.find().select('-groupSelfie').sort('-createdAt').limit(4),
  ]);
  res.json({
    registeredPilgrims: pilgrimsAgg[0] ? pilgrimsAgg[0].n : 0, totalRegistrations: regs, lostFound, medicalEmergencies: medical,
    totalUsers, volunteers, medicalStaff, resolvedSOS, pendingSOS, myTasks, recentRegistrations: recent,
  });
}));
module.exports = router;