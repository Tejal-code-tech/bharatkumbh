// Talks to the Python/OpenCV face service and compares face embeddings.
const Registration = require('../models/Registration');

const faceUrl = () => process.env.FACE_SERVICE_URL || 'http://127.0.0.1:8001';
const THRESHOLD = Number(process.env.FACE_MATCH_THRESHOLD || 0.363); // OpenCV SFace: cosine >= 0.363 means "same person"
const STRONG = Number(process.env.FACE_STRONG_THRESHOLD || 0.5);

class FaceServiceError extends Error {
  constructor(message, status = 502) { super(message); this.status = status; }
}

// Returns { faces: [{ box, score, embedding }], imageSize }
async function embed(image, timeoutMs = 90000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  let res;
  try {
    res = await fetch(`${faceUrl()}/embed`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ image }), signal: ctrl.signal,
    });
  } catch (e) {
    throw new FaceServiceError(
      e.name === 'AbortError' ? 'Face service timed out' : 'Face service is not running. Start it: cd face-service && python app.py', 503);
  } finally { clearTimeout(timer); }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new FaceServiceError(body.error || 'Face service error', res.status === 400 ? 400 : 502);
  return body;
}

function cosine(a, b) {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) { dot += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i]; }
  return na && nb ? dot / Math.sqrt(na * nb) : 0;
}

// queryFaces: faces from the lost-person photo; regs: registrations that have .faces (group selfie faces)
function matchFaces(queryFaces, regs, { threshold = THRESHOLD, strong = STRONG, limit = 10 } = {}) {
  const out = [];
  for (const r of regs) {
    let best = null;
    for (const q of queryFaces) {
      for (const f of r.faces || []) {
        const s = cosine(q.embedding, f.embedding);
        if (!best || s > best.sim) best = { sim: s, box: f.box };
      }
    }
    if (best && best.sim >= threshold) {
      out.push({
        registrationId: String(r._id), similarity: Math.round(best.sim * 1000) / 1000, percent: Math.round(Math.max(0, best.sim) * 100),
        level: best.sim >= strong ? 'strong' : 'possible', faceBox: best.box,
        destination: r.destination, groupSize: r.groupSize, entryPoint: r.entryPoint, contactName: r.contactName, contactPhone: r.contactPhone, createdAt: r.createdAt,
      });
    }
  }
  return out.sort((a, b) => b.similarity - a.similarity).slice(0, limit);
}

const unindexed = { facesIndexed: { $ne: true }, groupSelfie: { $exists: true, $nin: [null, ''] } };

// Detect + store faces of one registration's group selfie
async function indexRegistration(id) {
  const reg = await Registration.findById(id).select('groupSelfie');
  if (!reg || !reg.groupSelfie) return;
  const { faces } = await embed(reg.groupSelfie);
  reg.faces = (faces || []).slice(0, 60).map((f) => ({ box: f.box, score: f.score, embedding: f.embedding }));
  reg.facesIndexed = true;
  await reg.save();
}

// Which registered groups contain someone who looks like these faces? (scans not-yet-scanned selfies first)
async function suggestGroups(queryFaces, limit = 3) {
  const pending = await Registration.find(unindexed).select('_id').limit(25);
  for (const p of pending) {
    try { await indexRegistration(p._id); } catch (e) { if (e.status === 503) break; }
  }
  const regs = await Registration.find({ facesIndexed: true, 'faces.0': { $exists: true } })
    .select('destination groupSize entryPoint contactName contactPhone createdAt faces');
  return matchFaces(queryFaces, regs, { limit });
}

module.exports = { embed, cosine, matchFaces, indexRegistration, suggestGroups, unindexed, FaceServiceError, THRESHOLD, faceUrl };