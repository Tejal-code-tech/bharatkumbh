const m = require('mongoose');
module.exports = m.model('Sos', new m.Schema({
  priority: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'critical' },
  message: { type: String, default: 'Emergency SOS alert activated' },
  location: { lat: Number, lng: Number },
  status: { type: String, enum: ['pending', 'acknowledged', 'resolved'], default: 'pending' },
  assignedTo: { type: m.Schema.Types.ObjectId, ref: 'User' },
  taskStarted: { type: Boolean, default: false },
  createdBy: { type: String, default: 'Guest' },
}, { timestamps: true }));
