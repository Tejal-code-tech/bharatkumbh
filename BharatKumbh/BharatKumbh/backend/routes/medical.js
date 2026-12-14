const router = require('express').Router();
const MedicalCase = require('../models/MedicalCase');
const { protect, allow, optionalAuth, wrap } = require('../middleware/auth');

router.post('/', optionalAuth, wrap(async (req, res) => {
  const { patientName, age, issue, allergies, emergencyContact } = req.body;
  if (!/^[A-Za-z\s.]+$/.test(patientName || '')) return res.status(400).json({ message: 'Name must contain letters only' });
  if (!/^\d{1,2}$/.test(String(age))) return res.status(400).json({ message: 'Age must be 1-2 digits' });
  if (!issue || !/^[^<>]+$/.test(issue)) return res.status(400).json({ message: 'Describe the medical issue (text only)' });
  const c = await MedicalCase.create({ patientName, age, issue, allergies, emergencyContact, reportedBy: req.user ? req.user.name : 'Guest' });
  res.status(201).json(c);
}));
router.get('/', protect, allow('medical', 'admin'), wrap(async (req, res) => {
  const q = {};
  if (req.query.status) q.status = req.query.status;
  if (req.query.priority) q.priority = req.query.priority;
  res.json(await MedicalCase.find(q).sort('-createdAt'));
}));
router.patch('/:id/status', protect, allow('medical', 'admin'), wrap(async (req, res) => {
  res.json(await MedicalCase.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true }));
}));
module.exports = router;
