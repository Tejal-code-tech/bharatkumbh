const router = require('express').Router();
const LostFound = require('../models/LostFound');
const Registration = require('../models/Registration');
const { protect, allow, wrap } = require('../middleware/auth');
const { embed, matchFaces, indexRegistration, faceUrl, THRESHOLD } = require('../utils/face');

const unindexed = { facesIndexed: { $ne: true }, groupSelfie: { $exists: true, $nin: [null, ''] } };

// Is the face service running?
router.get('/status', protect, allow('admin', 'volunteer'), wrap(async (req, res) => {
  try {
    const r = await fetch(`${faceUrl()}/health`);
    const j = await r.json();
    res.json({ faceService: 'up', modelsReady: !!j.modelsReady, threshold: THRESHOLD, groupSelfiesPending: await Registration.countDocuments(unindexed) });
  } catch { res.json({ faceService: 'down' }); }
}));

// Match a lost-person photo against all group selfies. Staff only (volunteer, admin).
// Body: { lostId, photoIndex }  or  { image }  (base64 data-uri)
router.post('/', protect, allow('volunteer', 'admin'), wrap(async (req, res) => {
  let image = req.body.image;
  if (!image && req.body.lostId) {
    const item = await LostFound.findById(req.body.lostId).select('photos');
    image = item && item.photos ? item.photos[Number(req.body.photoIndex || 0)] : null;
  }
  if (!image) return res.status(400).json({ message: 'No photo to match' });

  const q = await embed(image);                       // faces in the lost-person photo
  if (!q.faces || !q.faces.length) return res.json({ queryFaces: 0, matches: [], checked: 0, pending: 0 });

  // process group selfies that have not been scanned yet (older registrations, or the service was down earlier)
  const pending = await Registration.find(unindexed).select('_id').limit(25);
  for (const p of pending) {
    try { await indexRegistration(p._id); } catch (e) { if (e.status === 503) break; }
  }
  const regs = await Registration.find({ facesIndexed: true, 'faces.0': { $exists: true } })
    .select('destination groupSize entryPoint contactName contactPhone createdAt faces');
  const matches = matchFaces(q.faces.slice(0, 5), regs);
  res.json({ queryFaces: q.faces.length, checked: regs.length, pending: await Registration.countDocuments(unindexed), matches });
}));

module.exports = router;