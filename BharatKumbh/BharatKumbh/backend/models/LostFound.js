const m = require('mongoose');
module.exports = m.model('LostFound', new m.Schema({
  type: { type: String, enum: ['lost', 'found'], required: true },
  itemName: { type: String, required: true },
  description: String,
  address: String,
  coordinates: { lat: Number, lng: Number },
  dateTime: { type: Date, default: Date.now },
  contactPhone: String,
  photos: [String],
  status: { type: String, enum: ['open', 'matched'], default: 'open' },
  reportedBy: { type: String, default: 'Guest' },
  reportedById: { type: m.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true }));
