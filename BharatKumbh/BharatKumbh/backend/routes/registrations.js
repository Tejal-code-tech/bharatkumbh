const router = require('express').Router();
const Registration = require('../models/Registration');
const { indexRegistration } = require('../utils/face');
const { protect, allow, optionalAuth, wrap } = require('../middleware/auth');

const CODES = { 'Railway Station': 'railway_station', 'Bus Stand': 'bus_stand', 'Parking Area': 'parking_area', Other: 'other' };

router.post('/', optionalAuth, wrap(async (req, res) => {
  const b = req.body;
  if (!/^\d{10}$/.test(b.contactPhone || '')) return res.status(400).json({ message: 'Enter a valid 10-digit phone number' });
  const r = await Registration.create({
    ...b, entryPointCode: CODES[b.entryPoint] || 'other', registeredBy: req.user && req.user._id,
  });
  indexRegistration(r._id).catch(() => {}); // find the faces in the group selfie in the background (needs the face service)
  res.status(201).json(r);
}));
router.get('/', protect, allow('admin', 'volunteer'), wrap(async (req, res) => {
  const q = req.query.destination && req.query.destination !== 'All' ? { destination: req.query.destination } : {};
  res.json(await Registration.find(q).select('-groupSelfie -faces').sort('-createdAt'));
}));
router.get('/:id', protect, allow('admin', 'volunteer'), wrap(async (req, res) => {
  const r = await Registration.findById(req.params.id).select('-faces');
  r ? res.json(r) : res.status(404).json({ message: 'Not found' });
}));
module.exports = router;