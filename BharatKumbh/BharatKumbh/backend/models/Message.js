const m = require('mongoose');
module.exports = m.model('Message', new m.Schema({
  sender: String, role: String, text: { type: String, required: true },
}, { timestamps: true }));
