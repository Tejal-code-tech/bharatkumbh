const m = require('mongoose');
module.exports = m.model('LostFound', new m.Schema({
  type: { type: String, enum: ['lost', 'found'], required: true },
  isPerson: { type: Boolean, default: false },          // true = missing person (shown to everyone with the photo)
  itemName: { type: String, required: true },           // person's name when isPerson
  description: String,
  address: String,
  coordinates: { lat: Number, lng: Number },
  dateTime: { type: Date, default: Date.now },
  contactPhone: String,
  photos: [String],
  status: { type: String, enum: ['open', 'matched'], default: 'open' },
  reportedBy: { type: String, default: 'Guest' },
  reportedById: { type: m.Schema.Types.ObjectId, ref: 'User' },
  // someone uploaded a photo of this person and the face matched the report
  sightings: [{ _id: false, at: Date, matchPercent: Number, photo: String }],
}, { timestamps: true }));