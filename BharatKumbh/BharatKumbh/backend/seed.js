const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Place = require('./models/Place');
const Inventory = require('./models/Inventory');
const Camp = require('./models/Camp');
const Message = require('./models/Message');
const Registration = require('./models/Registration');
const LostFound = require('./models/LostFound');
const Sos = require('./models/Sos');
const MedicalCase = require('./models/MedicalCase');

(async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/bharatkumbh');
  // Drop collections (data AND old indexes left by earlier projects, e.g. a stale unique "qrToken" index), then rebuild our indexes
  const models = [User, Place, Inventory, Camp, Message, Registration, LostFound, Sos, MedicalCase];
  for (const M of models) {
    try { await M.collection.drop(); } catch (e) { /* collection did not exist */ }
  }
  for (const M of models) await M.syncIndexes();
  const h = (p) => bcrypt.hashSync(p, 10);
  const [admin, vol, med] = await User.create([
    { name: 'Admin User', email: 'admin@kumbh.com', password: h('admin123'), role: 'admin' },
    { name: 'Volunteer User', email: 'volunteer@kumbh.com', password: h('volunteer123'), role: 'volunteer' },
    { name: 'Medical Team User', email: 'medical@kumbh.com', password: h('medical123'), role: 'medical' },
    { name: 'Pilgrim User', email: 'pilgrim@kumbh.com', password: h('pilgrim123'), role: 'pilgrim' },
  ]);
  // capacity = max people the place can hold (placeholder numbers - set the real ones from the admin app / here)
  const P = (name, type, icon, description, lat, lng, capacity, destination) => ({ name, type, icon, description, lat, lng, capacity, destination });
  await Place.create([
    P('Ramkund', 'ghat', '🕉️', 'Sacred bathing ghat on Godavari', 19.9975, 73.7898, 5000, 'Ramkund'),
    P('Panchavati Ghat', 'ghat', '🌊', 'Famous ghat for holy dip', 20.0063, 73.7910, 6000, 'Panchavati'),
    P('Tapovan Ghat', 'ghat', '🌊', 'Quiet ghat near Tapovan', 20.0165, 73.8070, 3000, 'Tapovan'),
    P('Kalaram Temple', 'temple', '🛕', 'Ancient black stone Ram temple', 20.0059, 73.7922, 4000),
    P('Trimbakeshwar Temple', 'temple', '🔱', 'One of the 12 Jyotirlingas', 19.9322, 73.5307, 8000, 'Trambak'),
    P('Saptashrungi Devi', 'temple', '🛕', 'Shakti Peeth on Saptashrungi hill', 20.3995, 73.8920, 6000),
    P('Sundarnarayan Temple', 'temple', '🛕', 'Historic Vishnu temple on Godavari bank', 19.9990, 73.7860, 2000),
    P('Pilgrim Camp A', 'camp', '⛺', 'Main accommodation camp', 20.0100, 73.7800, 1500),
    P('Pilgrim Camp B', 'camp', '⛺', 'Secondary accommodation camp', 20.0150, 73.7750, 1500),
    P('Pilgrim Camp C', 'camp', '⛺', 'Overflow accommodation camp', 20.0200, 73.7700, 1000),
    P('Panchavati Medical Camp', 'medical', '🏥', '24x7 medical support', 20.0070, 73.7915, 200),
    P('Civil Hospital Nashik', 'medical', '🏥', 'Government hospital', 19.9990, 73.7770, 500),
    P('Ramkund First Aid Post', 'medical', '🩺', 'First aid near the ghat', 19.9980, 73.7895, 100),
    P('Food Court - Main', 'other', '🍽️', 'Main food distribution center', 20.0040, 73.7850, 800),
    P('Water Station A', 'other', '💧', 'Drinking water facility', 20.0020, 73.7880, 300),
    P('Parking Area', 'other', '🅿️', 'Vehicle parking', 20.0120, 73.7950, 1000),
    P('Public Restrooms', 'other', '🚻', 'Sanitation block', 20.0010, 73.7870, 200),
  ]);
  await Inventory.create([
    { name: 'Bandages', quantity: 150, unit: 'pieces', minQuantity: 30 },
    { name: 'Antiseptic', quantity: 50, unit: 'bottles', minQuantity: 15 },
    { name: 'Pain Relievers', quantity: 200, unit: 'tablets', minQuantity: 50 },
    { name: 'First Aid Kits', quantity: 25, unit: 'kits', minQuantity: 30 },
  ]);
  await Camp.create({ location: 'Panchavati Medical Camp', status: 'Operational', hours: '24x7', contact: '108' });
  await Message.create([
    { sender: 'Coordinator', role: 'admin', text: 'All volunteers report to Sector 5' },
    { sender: 'Team', role: 'volunteer', text: 'Water station setup complete' },
  ]);
  await Registration.create([
    { destination: 'Panchavati', groupSize: 21, luggageCount: 11, entryPoint: 'Railway Station', entryPointCode: 'railway_station', contactName: 'Onkar', contactPhone: '7841890178', location: { lat: 20.0167195, lng: 73.8420207 } },
    { destination: 'Trambak', groupSize: 5, luggageCount: 3, entryPoint: 'Other', entryPointCode: 'other', contactName: 'Rushi', contactPhone: '9193735285' },
    { destination: 'Trambak', groupSize: 2, luggageCount: 1, entryPoint: 'Parking Area', entryPointCode: 'parking_area', contactPhone: '9373528748' },
    { destination: 'Ramkund', groupSize: 5, luggageCount: 4, entryPoint: 'Parking Area', entryPointCode: 'parking_area', contactName: 'Rushi', contactPhone: '9373528748' },
  ]);
  await LostFound.create([
    { type: 'lost', itemName: 'Person', description: 'Height 5.2', address: 'Ramkund', coordinates: { lat: 20.00751, lng: 73.770275 }, contactPhone: '9765839177', reportedBy: 'Rushikesh' },
    { type: 'lost', itemName: 'Raj', description: 'Tall, fair', address: 'Ramkund', contactPhone: '9000000001', reportedBy: 'Onkar Wakchaure' },
    { type: 'found', itemName: 'Raju', description: 'Male, 5.8ft, fair', address: 'Matoshri', contactPhone: '9000000002', reportedBy: 'Onkar Wakchaure' },
    { type: 'found', itemName: 'Vishal', description: 'Gora', address: 'Ramkund', status: 'matched', contactPhone: '9000000003', reportedBy: 'Volunteer User' },
  ]);
  await Sos.create([
    { location: { lat: 20.0075, lng: 73.8209 }, status: 'pending' },
    { location: { lat: 19.9903, lng: 73.9105 }, status: 'pending' },
    { location: { lat: 20.0373, lng: 73.8118 }, status: 'resolved' },
    { location: { lat: 20.0693634, lng: 73.8389436 }, status: 'acknowledged', assignedTo: vol._id },
  ]);
  await MedicalCase.create([
    { patientName: 'Rama Aade', age: 23, issue: 'Cut on Hand', priority: 'medium', status: 'pending' },
    { patientName: 'Onkar Wakchaure', age: 21, issue: 'Fever', priority: 'medium', status: 'resolved' },
    { patientName: 'Rushi Solanke', age: 20, issue: 'Xyz', priority: 'medium', status: 'pending' },
    { patientName: 'Rushi', age: 25, issue: 'Cut in hand', priority: 'medium', status: 'pending' },
  ]);
  console.log('Seeded. Logins: admin@kumbh.com/admin123, volunteer@kumbh.com/volunteer123, medical@kumbh.com/medical123, pilgrim@kumbh.com/pilgrim123');
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });