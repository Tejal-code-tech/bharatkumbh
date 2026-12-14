const router = require('express').Router();
const LostFound = require('../models/LostFound');
const { protect, allow, optionalAuth, wrap } = require('../middleware/auth');
const staff = (u) => u && ['admin', 'volunteer'].includes(u.role);

router.post('/', optionalAuth, wrap(async (req, res) => {
  const b = req.body;
  if (!b.itemName || !b.contactPhone) return res.status(400).json({ message: 'Item name and contact phone are required' });
  const r = await LostFound.create({
    ...b, reportedBy: req.user ? req.user.name : 'Guest', reportedById: req.user && req.user._id,
  });
  res.status(201).json(r);
}));
// Pilgrims see recent reports without phone numbers / photos; staff see everything
router.get('/', optionalAuth, wrap(async (req, res) => {
  const q = {};
  if (['lost', 'found'].includes(req.query.type)) q.type = req.query.type;
  if (['open', 'matched'].includes(req.query.status)) q.status = req.query.status;
  if (req.query.search) q.$or = [{ itemName: new RegExp(req.query.search, 'i') }, { description: new RegExp(req.query.search, 'i') }, { address: new RegExp(req.query.search, 'i') }];
  const sel = staff(req.user) ? '' : '-contactPhone -photos';
  res.json(await LostFound.find(q).select(sel).sort('-createdAt'));
}));
router.get('/:id', protect, allow('admin', 'volunteer'), wrap(async (req, res) => {
  const r = await LostFound.findById(req.params.id);
  r ? res.json(r) : res.status(404).json({ message: 'Not found' });
}));
// Mark as found / matched. Allowed for admin, volunteers, and the logged-in pilgrim who reported the item.
router.patch('/:id/match', protect, wrap(async (req, res) => {
  const item = await LostFound.findById(req.params.id);
  if (!item) return res.status(404).json({ message: 'Report not found' });
  const owner = item.reportedById && String(item.reportedById) === String(req.user._id);
  if (!['admin', 'volunteer'].includes(req.user.role) && !owner) return res.status(403).json({ message: 'Only the reporter or staff can update this report' });
  item.status = 'matched';
  await item.save();
  res.json(item);
}));
module.exports = router;