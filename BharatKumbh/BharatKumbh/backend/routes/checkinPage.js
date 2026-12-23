// Landing page opened when someone scans the registration QR with the normal phone camera.
// It opens the BharatKumbh app on the QR Check-in screen (or offers the download).
const router = require('express').Router();

const LABELS = { railway_station: 'Railway Station', bus_stand: 'Bus Stand', parking_area: 'Parking Area', other: 'Other' };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

router.get('/', (req, res) => {
  const entry = String(req.query.entry || '').toLowerCase().replace(/[^a-z_]/g, '');
  const label = LABELS[entry] || '';
  const q = entry ? `?entry=${entry}` : '';
  const scheme = `bharatkumbh://checkin${q}`;
  const apk = process.env.APK_URL || '';
  const intent = `intent://checkin${q}#Intent;scheme=bharatkumbh;package=com.bharatkumbh.app;${apk ? `S.browser_fallback_url=${encodeURIComponent(apk)};` : ''}end`;
  res.set('Cache-Control', 'no-store').type('html').send(`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>BharatKumbh - Group registration</title>
<style>
body{margin:0;font-family:Arial,Helvetica,sans-serif;background:#FFF5F7;color:#4A1A28;text-align:center}
header{background:#9F1239;color:#fff;padding:26px 12px}header h1{margin:0;font-size:30px}header p{margin:6px 0 0;color:#F9D5DD}
main{padding:24px 18px;max-width:460px;margin:auto}
.where{display:inline-block;background:#fff;border:2px solid #9F1239;border-radius:14px;padding:8px 18px;font-weight:bold;color:#9F1239;margin:6px 0 14px}
.btn{display:block;background:#9F1239;color:#fff;text-decoration:none;font-weight:bold;font-size:20px;padding:16px;border-radius:30px;margin:16px 0}
.btn.alt{background:#fff;color:#9F1239;border:2px solid #9F1239;font-size:16px}
small{color:#7A5460;display:block;margin-top:14px;line-height:1.5}
</style></head><body>
<header><h1>BharatKumbh</h1><p>Maha Kumbh Nashik 2027</p></header>
<main>
<h2>Register your group</h2>
<div>अपने समूह का पंजीकरण करें / तुमच्या गटाची नोंदणी करा</div>
${label ? `<div class="where">${esc(label)}</div>` : ''}
<a class="btn" id="open" href="${esc(scheme)}">Open BharatKumbh app</a>
${apk ? `<a class="btn alt" href="${esc(apk)}">App not installed? Download it</a>` : '<small>App not installed? Ask a volunteer for help.</small>'}
<small>Emergency: 112 &nbsp;|&nbsp; Ambulance: 108 &nbsp;|&nbsp; Police: 100</small>
</main>
<script>
var android=/android/i.test(navigator.userAgent);
var target=android?${JSON.stringify(intent).replace(/</g, '\\u003c')}:${JSON.stringify(scheme)};
document.getElementById('open').addEventListener('click',function(e){e.preventDefault();window.location.href=target;});
setTimeout(function(){window.location.href=target;},400);
</script></body></html>`);
});

module.exports = router;