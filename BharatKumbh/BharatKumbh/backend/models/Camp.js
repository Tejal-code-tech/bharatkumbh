const m = require('mongoose');
module.exports = m.model('Camp', new m.Schema({
  location: String, status: { type: String, default: 'Operational' }, hours: { type: String, default: '24x7' }, contact: { type: String, default: '108' },
}));
