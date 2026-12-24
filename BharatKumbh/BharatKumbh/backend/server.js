require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./config/db');

const app = express();
app.set('trust proxy', 1); // behind Render's proxy, so rate limits see the real client IP
app.use(cors());
app.use(express.json({ limit: '25mb' })); // selfies / photos are sent as base64
app.use(morgan('dev'));

app.get('/', (req, res) => res.json({ ok: true, app: 'BharatKumbh API - Maha Kumbh Nashik 2027', checkin: true, version: 'checkin-page-v1' }));
app.use('/checkin', require('./routes/checkinPage')); // landing page for the registration QR
app.use('/api/auth', require('./routes/auth'));
app.use('/api/registrations', require('./routes/registrations'));
app.use('/api/lostfound', require('./routes/lostfound'));
app.use('/api/sos', require('./routes/sos'));
app.use('/api/medical', require('./routes/medical'));
app.use('/api/facematch', require('./routes/facematch'));
app.use('/api/missing', require('./routes/missing'));
app.use('/api', require('./routes/misc'));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Server error' });
});

const PORT = process.env.PORT || 5000;
connectDB()
  .then(() => app.listen(PORT, '0.0.0.0', () => console.log(`API running on http://0.0.0.0:${PORT}`)))
  .catch((e) => { console.error('DB connection failed:', e.message); process.exit(1); });