const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    // Snapshot fields: the order stays correct even if the product later changes.
    name: { type: String, required: true },
    brand: { type: String, default: '' },
    shadeName: { type: String, default: '' },
    price: { type: Number, required: true, min: 0 },
    qty: { type: Number, required: true, min: 1 },
    image: { type: String, default: '' },
  },
  { _id: true }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true, index: true },
    customer: {
      name: { type: String, required: [true, 'Customer name is required'], trim: true },
      phone: { type: String, required: [true, 'Customer phone is required'], trim: true },
      email: { type: String, trim: true, lowercase: true, default: '' },
      address: { type: String, required: [true, 'Customer address is required'], trim: true },
      city: { type: String, trim: true, default: '' },
      notes: { type: String, trim: true, default: '' },
    },
    items: { type: [orderItemSchema], required: true, validate: [(v) => v.length > 0, 'Order needs at least one item'] },
    subtotal: { type: Number, required: true, min: 0 },
    shippingFee: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 0 },
    paymentMethod: {
      type: String,
      required: true,
      enum: { values: ['instapay', 'vodafone_cash'], message: 'paymentMethod must be instapay or vodafone_cash' },
    },
    paymentScreenshot: { type: String, default: '' },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'],
      default: 'pending',
      index: true,
    },
  },
  { timestamps: true } // provides createdAt / updatedAt
);

module.exports = mongoose.model('Order', orderSchema);
