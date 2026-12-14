// Live crowd calculation for a place
const STAFF_FRESH_MS = 2 * 60 * 60 * 1000;   // a staff headcount is trusted for 2 hours
const CHECKIN_WINDOW_MS = 3 * 60 * 60 * 1000; // QR check-ins from the last 3 hours count as "people there"

const level = (pct) => (pct == null ? 'No data' : pct >= 80 ? 'Very High' : pct >= 70 ? 'High' : pct >= 50 ? 'Moderate' : 'Low');

// place: mongoose doc or plain object; byDest: { Ramkund: peopleCount, ... } from recent check-ins
function live(place, byDest = {}, now = Date.now()) {
  const o = place.toObject ? place.toObject() : { ...place };
  const staffFresh = o.staffCount != null && o.staffCountAt && now - new Date(o.staffCountAt).getTime() < STAFF_FRESH_MS;
  let count = null, source = 'none', updatedAt = null;
  if (staffFresh) { count = o.staffCount; source = 'staff'; updatedAt = o.staffCountAt; }
  else if (o.destination) { count = byDest[o.destination] || 0; source = 'checkins'; updatedAt = new Date(now); }
  const pct = count != null && o.capacity > 0 ? Math.min(100, Math.round((count / o.capacity) * 100)) : null;
  return { ...o, liveCount: count, source, updatedAt, crowdPercent: pct, crowdLevel: level(pct) };
}
module.exports = { live, level, STAFF_FRESH_MS, CHECKIN_WINDOW_MS };