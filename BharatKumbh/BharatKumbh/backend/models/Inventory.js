const m = require('mongoose');
const s = new m.Schema({
  name: String, quantity: Number, unit: String, minQuantity: { type: Number, default: 10 },
}, { toJSON: { virtuals: true } });
s.virtual('low').get(function () { return this.quantity <= this.minQuantity; });
module.exports = m.model('Inventory', s);
