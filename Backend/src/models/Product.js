const mongoose = require('mongoose');

const shadeSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Shade name is required'], trim: true },
    colorHex: {
      type: String,
      trim: true,
      default: '',
      validate: {
        validator: (v) => !v || /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(v),
        message: 'colorHex must look like #RRGGBB',
      },
    },
    images: { type: [String], default: [] },
    stock: { type: Number, default: 0, min: [0, 'Shade stock cannot be negative'] },
  },
  { _id: true }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Product name is required'], trim: true },
    brand: { type: String, trim: true, default: '' },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: { values: ['makeup', 'perfumes', 'skincare'], message: 'category must be makeup, perfumes or skincare' },
      index: true,
    },
    subcategory: { type: String, trim: true, default: '', index: true },
    price: { type: Number, required: [true, 'Price is required'], min: [0, 'Price cannot be negative'] },
    oldPrice: { type: Number, default: null, min: [0, 'oldPrice cannot be negative'] },
    description: { type: String, trim: true, default: '' },
    sizeMl: { type: Number, default: null, min: [0, 'sizeMl cannot be negative'] },
    sizeType: {
      type: String,
      enum: { values: ['mini', 'full'], message: 'sizeType must be mini or full' },
      default: 'full',
    },
    images: { type: [String], default: [] },
    shades: { type: [shadeSchema], default: [] },
    stock: { type: Number, default: 0, min: [0, 'Stock cannot be negative'] },
    inStock: { type: Boolean, default: true }, // manual on/off toggle, independent of stock count
    isOffer: { type: Boolean, default: false, index: true },
    isAddon: { type: Boolean, default: false, index: true }, // affordable add-on suggestion
    isFeatured: { type: Boolean, default: false, index: true },
  },
  { timestamps: true } // provides createdAt / updatedAt
);

module.exports = mongoose.model('Product', productSchema);
