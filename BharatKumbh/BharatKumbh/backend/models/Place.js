const m = require('mongoose');
module.exports = m.model('Place', new m.Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ['ghat', 'temple', 'camp', 'medical', 'other'], required: true },
  description: String,
  icon: { type: String, default: '📍' },
  lat: Number, lng: Number,
  capacity: { type: Number, default: 0 },      // max people the place can hold (0 = unknown)
  destination: String,                         // matches the QR registration destination, for check-in based estimates
  staffCount: { type: Number, default: null }, // latest headcount reported by volunteers/admin
  staffCountAt: Date,
}));