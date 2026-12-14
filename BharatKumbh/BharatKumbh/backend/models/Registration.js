const m = require('mongoose');
module.exports = m.model('Registration', new m.Schema({
  qrCodeId: { type: String, default: 'Kumbhbharat Registration' },
  destination: { type: String, required: true },
  groupSize: { type: Number, required: true, min: 1, max: 50 },
  luggageCount: { type: Number, default: 0, min: 0, max: 20 },
  entryPoint: { type: String, required: true },
  entryPointCode: String,
  contactName: String,
  contactPhone: { type: String, required: true },
  location: { lat: Number, lng: Number },
  groupSelfie: String, // base64 data-uri
  faces: [{ _id: false, box: [Number], score: Number, embedding: [Number] }], // faces found in the selfie (OpenCV)
  facesIndexed: { type: Boolean, default: false },
  registeredBy: { type: m.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true }));