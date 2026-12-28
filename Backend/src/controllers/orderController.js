const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Settings = require('../models/Settings');
const asyncHandler = require('../utils/asyncHandler');

const ORDER_STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
const PAYMENT_METHODS = ['instapay', 'vodafone_cash'];

function generateOrderNumber() {
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `EL-${ymd}-${suffix}`;
}

const round2 = (n) => Math.round(n * 100) / 100;

// POST /api/orders  (public checkout)
// Body: { customer:{name,phone,email,address,city,notes},
//         items:[{productId,shadeName,qty}],
//         paymentMethod:"instapay"|"vodafone_cash", paymentScreenshot:"url" }
// Prices/totals are ALWAYS computed server-side from the DB — client-sent
// prices are ignored. Stock is decremented (per-shade when a shade is chosen).
const createOrder = asyncHandler(async (req, res) => {
  const { customer, items, paymentMethod, paymentScreenshot } = req.body || {};

  // --- basic validation ---------------------------------------------------
  if (!customer || !customer.name || !customer.phone || !customer.address) {
    return res.status(400).json({ message: 'customer.name, customer.phone and customer.address are required' });
  }
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: 'items must be a non-empty array' });
  }
  if (!PAYMENT_METHODS.includes(paymentMethod)) {
    return res.status(400).json({ message: `paymentMethod must be one of: ${PAYMENT_METHODS.join(', ')}` });
  }

  // --- resolve products & check stock (all checks before any decrement) ---
  const resolved = [];
  for (const item of items) {
    const qty = Number(item && item.qty);
    if (!item || !mongoose.isValidObjectId(item.productId) || !Number.isInteger(qty) || qty < 1) {
      return res.status(400).json({ message: 'Each item needs a valid productId and qty >= 1' });
    }
    const product = await Product.findById(item.productId);
    if (!product) return res.status(404).json({ message: `Product not found: ${item.productId}` });
    if (!product.inStock) return res.status(400).json({ message: `"${product.name}" is out of stock` });

    let shade = null;
    if (item.shadeName) {
      shade = product.shades.find(
        (s) => s.name.toLowerCase() === String(item.shadeName).trim().toLowerCase()
      );
      if (!shade) {
        return res.status(400).json({ message: `Shade "${item.shadeName}" not found for "${product.name}"` });
      }
      if (shade.stock < qty) {
        return res.status(400).json({ message: `Only ${shade.stock} left of "${product.name}" (${shade.name})` });
      }
    } else if (product.shades.length > 0 && product.stock < qty) {
      // Shaded product ordered without a shade: fall back to total stock check.
      return res.status(400).json({ message: `Only ${product.stock} left of "${product.name}"` });
    } else if (product.shades.length === 0 && product.stock < qty) {
      return res.status(400).json({ message: `Only ${product.stock} left of "${product.name}"` });
    }

    resolved.push({ product, shade, qty });
  }

  // Guard against the same product+shade appearing twice and overselling.
  const demand = new Map();
  for (const { product, shade, qty } of resolved) {
    const key = `${product._id}:${shade ? shade.name.toLowerCase() : ''}`;
    demand.set(key, (demand.get(key) || 0) + qty);
    const available = shade ? shade.stock : product.stock;
    if (demand.get(key) > available) {
      return res.status(400).json({ message: `Not enough stock for "${product.name}"${shade ? ` (${shade.name})` : ''}` });
    }
  }

  // --- totals ---------------------------------------------------------------
  const settings = await Settings.getOrCreate();
  const subtotal = round2(resolved.reduce((sum, { product, qty }) => sum + product.price * qty, 0));
  const shippingFee = subtotal >= settings.freeDeliveryThreshold ? 0 : settings.shippingFee;
  const total = round2(subtotal + shippingFee);

  const orderItems = resolved.map(({ product, shade, qty }) => ({
    productId: product._id,
    name: product.name,
    brand: product.brand,
    shadeName: shade ? shade.name : '',
    price: product.price,
    qty,
    image: (shade && shade.images && shade.images[0]) || product.images[0] || '',
  }));

  // --- decrement stock, then create the order ------------------------------
  for (const { product, shade, qty } of resolved) {
    if (shade) shade.stock -= qty;
    product.stock = Math.max(0, product.stock - qty);
    await product.save();
  }

  let order;
  try {
    order = await Order.create({
      orderNumber: generateOrderNumber(),
      customer: {
        name: customer.name,
        phone: customer.phone,
        email: customer.email || '',
        address: customer.address,
        city: customer.city || '',
        notes: customer.notes || '',
      },
      items: orderItems,
      subtotal,
      shippingFee,
      total,
      paymentMethod,
      paymentScreenshot: paymentScreenshot || '',
      status: 'pending',
    });
  } catch (err) {
    // Roll stock back if the order itself failed to save.
    for (const { product, shade, qty } of resolved) {
      if (shade) shade.stock += qty;
      product.stock += qty;
      await product.save().catch(() => {});
    }
    throw err;
  }

  return res.status(201).json(order);
});

// GET /api/orders  (admin) — optional ?status=pending etc.
const getOrders = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status) {
    if (!ORDER_STATUSES.includes(req.query.status)) {
      return res.status(400).json({ message: `status must be one of: ${ORDER_STATUSES.join(', ')}` });
    }
    filter.status = req.query.status;
  }
  const orders = await Order.find(filter).sort({ createdAt: -1 });
  return res.json(orders);
});

// GET /api/orders/:id  (admin) — :id may be the Mongo _id or the orderNumber.
const getOrder = asyncHandler(async (req, res) => {
  const order = await findOrder(req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });
  return res.json(order);
});

// PATCH /api/orders/:id/status  (admin)  Body: { status }
// Cancelling an order returns its items to stock; un-cancelling takes them out again.
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body || {};
  if (!ORDER_STATUSES.includes(status)) {
    return res.status(400).json({ message: `status must be one of: ${ORDER_STATUSES.join(', ')}` });
  }
  const order = await findOrder(req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });

  const wasCancelled = order.status === 'cancelled';
  const willCancel = status === 'cancelled';
  if (wasCancelled !== willCancel) {
    const direction = willCancel ? 1 : -1; // +1 restock, -1 re-decrement
    for (const item of order.items) {
      const product = await Product.findById(item.productId);
      if (!product) continue; // product deleted since ordering — nothing to restock
      if (item.shadeName) {
        const shade = product.shades.find(
          (s) => s.name.toLowerCase() === item.shadeName.toLowerCase()
        );
        if (shade) shade.stock = Math.max(0, shade.stock + direction * item.qty);
      }
      product.stock = Math.max(0, product.stock + direction * item.qty);
      await product.save();
    }
  }

  order.status = status;
  await order.save();
  return res.json(order);
});

async function findOrder(id) {
  if (mongoose.isValidObjectId(id)) {
    const byId = await Order.findById(id);
    if (byId) return byId;
  }
  return Order.findOne({ orderNumber: id });
}

module.exports = { createOrder, getOrders, getOrder, updateOrderStatus, generateOrderNumber };
