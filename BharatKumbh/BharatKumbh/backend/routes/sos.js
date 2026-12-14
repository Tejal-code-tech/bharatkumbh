const router = require('express').Router();
const Sos = require('../models/Sos');
const { protect, allow, optionalAuth, wrap } = require('../middleware/auth');

router.post('/', optionalAuth, wrap(async (req, res) => {
  const s = await Sos.create({
    location: req.body.location, message: req.body.message || undefined, priority: 'critical',
    createdBy: req.user ? req.user.name : 'Guest',
  });
  res.status(201).json(s);
}));
router.get('/', protect, allow('admin', 'volunteer'), wrap(async (req, res) => {
  const q = {};
  if (req.query.status) q.status = req.query.status;
  if (req.query.priority) q.priority = req.query.priority;
  if (req.query.mine === 'true') q.assignedTo = req.user._id;
  res.json(await Sos.find(q).sort('-createdAt'));
}));
router.get('/:id', protect, allow('admin', 'volunteer'), wrap(async (req, res) => {
  const s = await Sos.findById(req.params.id);
  s ? res.json(s) : res.status(404).json({ message: 'Not found' });
}));
router.patch('/:id/accept', protect, allow('volunteer', 'admin'), wrap(async (req, res) => {
  res.json(await Sos.findByIdAndUpdate(req.params.id, { status: 'acknowledged', assignedTo: req.user._id, taskStarted: false }, { new: true }));
}));
router.patch('/:id/start', protect, allow('volunteer', 'admin'), wrap(async (req, res) => {
  res.json(await Sos.findByIdAndUpdate(req.params.id, { taskStarted: true }, { new: true }));
}));
router.patch('/:id/resolve', protect, allow('volunteer', 'admin'), wrap(async (req, res) => {
  res.json(await Sos.findByIdAndUpdate(req.params.id, { status: 'resolved' }, { new: true }));
}));
module.exports = router;
