const m = require('mongoose');
module.exports = m.model('User', new m.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true }, // email, phone or user id
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'volunteer', 'medical', 'pilgrim'], default: 'pilgrim' },
  active: { type: Boolean, default: true },
}, { timestamps: true }));
