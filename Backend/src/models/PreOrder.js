const mongoose = require('mongoose');
const preOrderSchema = new mongoose.Schema({
  productName: { type: String, required: [true, 'Product name is required'], trim: true },
  link: { type: String, trim: true, default: '' },
  brand: { type: String, trim: true, default: '' },
  customerName: { type: String, required: [true, 'Customer name is required'], trim: true },
  phone: { type: String, required: [true, 'Phone is required'], trim: true },
  notes: { type: String, trim: true, default: '' },
  status: { type: String, enum: ['new', 'contacted', 'ordered', 'done', 'cancelled'], default: 'new', index: true },
}, { timestamps: true });
module.exports = mongoose.model('PreOrder', preOrderSchema);
