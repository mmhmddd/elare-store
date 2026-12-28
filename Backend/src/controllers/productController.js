const mongoose = require('mongoose');
const Product = require('../models/Product');
const asyncHandler = require('../utils/asyncHandler');

const PRODUCT_FIELDS = [
  'name', 'brand', 'category', 'subcategory', 'price', 'oldPrice', 'description',
  'sizeMl', 'sizeType', 'images', 'shades', 'stock', 'inStock',
  'isOffer', 'isAddon', 'isFeatured',
];

// Only accept known fields from the client (no mass-assignment of _id etc.).
function pickProductFields(body = {}) {
  const data = {};
  for (const field of PRODUCT_FIELDS) {
    if (body[field] !== undefined) data[field] = body[field];
  }
  // An empty-string oldPrice/sizeMl from a form means "none".
  if (data.oldPrice === '') data.oldPrice = null;
  if (data.sizeMl === '') data.sizeMl = null;
  return data;
}

const isTrue = (v) => v === true || v === 'true' || v === '1';

// GET /api/products?category=makeup|perfumes|skincare&subcategory=&search=&offer=true&featured=true&addon=true
const getProducts = asyncHandler(async (req, res) => {
  const { category, subcategory, search, offer, featured, addon } = req.query;
  const filter = {};

  if (category) filter.category = category;
  if (subcategory) filter.subcategory = new RegExp(`^${escapeRegExp(subcategory)}$`, 'i');
  if (isTrue(offer)) filter.isOffer = true;
  if (isTrue(featured)) filter.isFeatured = true;
  if (isTrue(addon)) filter.isAddon = true;
  if (search) {
    const rx = new RegExp(escapeRegExp(search), 'i');
    filter.$or = [{ name: rx }, { brand: rx }, { subcategory: rx }, { description: rx }];
  }

  const products = await Product.find(filter).sort({ createdAt: -1 });
  res.json(products);
});

// GET /api/products/:id
const getProduct = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ message: 'Product not found' });
  }
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  return res.json(product);
});

// POST /api/products  (admin)
const createProduct = asyncHandler(async (req, res) => {
  const product = await Product.create(pickProductFields(req.body));
  res.status(201).json(product);
});

// PUT /api/products/:id  (admin)
const updateProduct = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ message: 'Product not found' });
  }
  const product = await Product.findByIdAndUpdate(
    req.params.id,
    pickProductFields(req.body),
    { new: true, runValidators: true }
  );
  if (!product) return res.status(404).json({ message: 'Product not found' });
  return res.json(product);
});

// DELETE /api/products/:id  (admin)
const deleteProduct = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ message: 'Product not found' });
  }
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  return res.json({ message: 'Product deleted', id: product._id });
});

function escapeRegExp(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = { getProducts, getProduct, createProduct, updateProduct, deleteProduct };
