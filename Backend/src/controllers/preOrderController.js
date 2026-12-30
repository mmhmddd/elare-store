const PreOrder = require('../models/PreOrder');
const asyncHandler = require('../utils/asyncHandler');
exports.createPreOrder = asyncHandler(async (req, res) => {
  const { productName, link, brand, customerName, phone, notes } = req.body || {};
  const preOrder = await PreOrder.create({ productName, link, brand, customerName, phone, notes });
  res.status(201).json({ preOrder });
});
exports.getPreOrders = asyncHandler(async (req, res) => {
  const preOrders = await PreOrder.find().sort({ createdAt: -1 });
  res.json({ preOrders });
});
exports.updatePreOrderStatus = asyncHandler(async (req, res) => {
  const preOrder = await PreOrder.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true, runValidators: true });
  if (!preOrder) return res.status(404).json({ message: 'Pre-order not found' });
  res.json({ preOrder });
});
