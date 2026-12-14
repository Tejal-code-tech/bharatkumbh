const m = require('mongoose');
module.exports = m.model('MedicalCase', new m.Schema({
  patientName: { type: String, required: true },
  age: { type: Number, required: true },
  issue: { type: String, required: true },
  allergies: String,
  emergencyContact: String,
  caseType: { type: String, default: 'consultation' },
  priority: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'medium' },
  status: { type: String, enum: ['pending', 'in_progress', 'resolved'], default: 'pending' },
  reportedBy: String,
}, { timestamps: true }));
