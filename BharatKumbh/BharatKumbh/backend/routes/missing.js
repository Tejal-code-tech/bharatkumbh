// Missing persons: public alert list + "I found this person" (face check, then the family group's contact numbers)
const router = require('express').Router();
const LostFound = require('../models/LostFound');
const { optionalAuth, wrap } = require('../middleware/auth');
const { embed, cosine, suggestGroups, THRESHOLD } = require('../utils/face');

// small in-memory limiter so nobody can brute-force photos to collect phone numbers
const hits = new Map();
const limiter = (max, windowMs) => (req, res, next) => {
  const now = Date.now();
  const arr = (hits.get(req.ip) || []).filter((t) => now - t < windowMs);
  if (arr.length >= max) return res.status(429).json({ message: 'Too many attempts. Please wait a few minutes or ask a volunteer.' });
  arr.push(now); hits.set(req.ip, arr); next();
};

const openPersons = { isPerson: true, type: 'lost', status: 'open', 'photos.0': { $exists: true } };
const brief = (r) => ({ id: String(r._id), name: r.itemName, description: r.description, address: r.address, dateTime: r.dateTime, createdAt: r.createdAt });

// Everyone (guests too): open missing-person alerts. No phone numbers here.
router.get('/', wrap(async (req, res) => {
  const list = await LostFound.find(openPersons).select('itemName description address dateTime createdAt').sort('-createdAt').limit(20);
  res.json(list.map(brief));
}));

// The photo as a real image (so the app can load it lazily and cache it)
router.get('/:id/photo', wrap(async (req, res) => {
  const r = await LostFound.findById(req.params.id).select('photos isPerson');
  const m = r && r.isPerson && r.photos && r.photos[0] ? /^data:([^;]+);base64,(.*)$/s.exec(r.photos[0]) : null;
  if (!m) return res.status(404).json({ message: 'No photo' });
  res.set('Content-Type', m[1]); res.set('Cache-Control', 'public, max-age=300');
  res.send(Buffer.from(m[2], 'base64'));
}));

router.get('/:id', wrap(async (req, res) => {
  const r = await LostFound.findOne({ _id: req.params.id, isPerson: true }).select('itemName description address dateTime createdAt status');
  if (!r) return res.status(404).json({ message: 'Report not found' });
  res.json({ ...brief(r), status: r.status });
}));

// Someone found this person and uploads a photo of them.
// 1) the face must match the reported photo  2) then suggest the registered groups (contact numbers) that contain this person
router.post('/:id/found', optionalAuth, limiter(8, 10 * 60 * 1000), wrap(async (req, res) => {
  const image = req.body.image;
  if (!image) return res.status(400).json({ message: 'Add a photo of the person you found' });
  const item = await LostFound.findOne({ _id: req.params.id, isPerson: true, status: 'open' }).select('photos');
  if (!item || !item.photos || !item.photos[0]) return res.status(404).json({ message: 'This report is no longer open' });

  const [found, reported] = await Promise.all([embed(image), embed(item.photos[0])]);
  if (!found.faces || !found.faces.length) return res.json({ faceFound: false });
  if (!reported.faces || !reported.faces.length) {
    return res.json({ faceFound: true, verified: false, message: 'The reported photo has no clear face, so it cannot be checked automatically. Please ask a volunteer for help.' });
  }
  let best = -1;
  for (const a of found.faces) for (const b of reported.faces) best = Math.max(best, cosine(a.embedding, b.embedding));
  const percent = Math.round(Math.max(0, best) * 100);
  if (best < THRESHOLD) return res.json({ faceFound: true, verified: false, percent, message: 'This does not look like the missing person.' });

  const groups = await suggestGroups([...found.faces.slice(0, 3), ...reported.faces.slice(0, 3)], 3);
  // remember the sighting for the volunteers / admin (shown in the report details)
  await LostFound.updateOne({ _id: item._id }, { $push: { sightings: { $each: [{ at: new Date(), matchPercent: percent, photo: image }], $slice: -10 } } }).catch(() => {});
  res.json({ faceFound: true, verified: true, percent, groups });
}));

module.exports = router;