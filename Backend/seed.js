/**
 * Seed the Elare database: admin user, settings singleton and ~12 sample
 * products (makeup + perfumes + skincare).
 *
 *   npm run seed
 *
 * Admin comes from ADMIN_EMAIL / ADMIN_PASSWORD in .env
 * (defaults: admin@elare.eg / admin123 — CHANGE IT after first login).
 * Re-running resets the product catalogue to the samples below and resets
 * the admin password to the env value; existing settings values are kept
 * (defaults are only created if no settings document exists yet).
 * Orders are never touched.
 *
 * NOTE: sample product images are Unsplash placeholders — replace them with
 * real product photos (via POST /api/upload) before going live.
 */
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Admin = require('./src/models/Admin');
const Settings = require('./src/models/Settings');
const Product = require('./src/models/Product');

const img = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`;

const products = [
  // ------------------------------ MAKEUP ------------------------------
  {
    name: 'Velvet Matte Blush',
    brand: 'Elare Beauty',
    category: 'makeup',
    subcategory: 'Face',
    price: 349,
    oldPrice: 449,
    description: 'Silky matte blush that blends like a dream for a natural, healthy flush. Buildable colour, zero patchiness.',
    sizeMl: null,
    sizeType: 'full',
    images: [img('photo-1596462502278-27bfdc403348'), img('photo-1522335789203-aabd1fc54bc9')],
    shades: [
      { name: 'Rose Petal', colorHex: '#E8A0A8', images: [img('photo-1596462502278-27bfdc403348')], stock: 25 },
      { name: 'Peachy Glow', colorHex: '#F2B183', images: [img('photo-1522335789203-aabd1fc54bc9')], stock: 18 },
      { name: 'Berry Kiss', colorHex: '#B04A5A', images: [img('photo-1487412947147-5cebf100ffc2')], stock: 12 },
    ],
    stock: 55,
    inStock: true,
    isOffer: true,
    isAddon: false,
    isFeatured: true,
  },
  {
    name: 'Sun-Kissed Bronzer',
    brand: 'Elare Beauty',
    category: 'makeup',
    subcategory: 'Face',
    price: 399,
    oldPrice: null,
    description: 'Warm matte bronzer for that just-back-from-the-beach glow. No orange tones, no glitter — just sun.',
    sizeMl: null,
    sizeType: 'full',
    images: [img('photo-1512496015851-a90fb38ba796')],
    shades: [
      { name: 'Light Tan', colorHex: '#C68B59', images: [img('photo-1512496015851-a90fb38ba796')], stock: 20 },
      { name: 'Deep Bronze', colorHex: '#8A5A33', images: [img('photo-1522335789203-aabd1fc54bc9')], stock: 15 },
    ],
    stock: 35,
    inStock: true,
    isOffer: false,
    isAddon: false,
    isFeatured: false,
  },
  {
    name: 'Precision Brow Pencil',
    brand: 'Elare Beauty',
    category: 'makeup',
    subcategory: 'Eyes',
    price: 179,
    oldPrice: 229,
    description: 'Ultra-fine tip for hair-like strokes and a spoolie on the other end. Water-resistant, lasts all day.',
    sizeMl: null,
    sizeType: 'full',
    images: [img('photo-1487412947147-5cebf100ffc2')],
    shades: [
      { name: 'Soft Brown', colorHex: '#6B4A2F', images: [img('photo-1487412947147-5cebf100ffc2')], stock: 40 },
      { name: 'Dark Brown', colorHex: '#3E2A1E', images: [img('photo-1596462502278-27bfdc403348')], stock: 35 },
      { name: 'Black', colorHex: '#1A1A1A', images: [img('photo-1512496015851-a90fb38ba796')], stock: 22 },
    ],
    stock: 97,
    inStock: true,
    isOffer: true,
    isAddon: true,
    isFeatured: false,
  },
  {
    name: 'Satin Lipstick',
    brand: 'Elare Beauty',
    category: 'makeup',
    subcategory: 'Lips',
    price: 299,
    oldPrice: 379,
    description: 'Creamy satin lipstick with vitamin E. Full colour in one swipe, comfortable for hours — never drying.',
    sizeMl: null,
    sizeType: 'full',
    images: [img('photo-1586495777744-4413f21062fa'), img('photo-1596462502278-27bfdc403348')],
    shades: [
      { name: 'Nude Rose', colorHex: '#C98A7D', images: [img('photo-1586495777744-4413f21062fa')], stock: 30 },
      { name: 'Classic Red', colorHex: '#B01E28', images: [img('photo-1596462502278-27bfdc403348')], stock: 26 },
      { name: 'Mauve', colorHex: '#9C5B6B', images: [img('photo-1522335789203-aabd1fc54bc9')], stock: 14 },
    ],
    stock: 70,
    inStock: true,
    isOffer: true,
    isAddon: false,
    isFeatured: true,
  },
  {
    name: 'Second-Skin Foundation',
    brand: 'Elare Beauty',
    category: 'makeup',
    subcategory: 'Face',
    price: 549,
    oldPrice: null,
    description: 'Medium-to-full coverage foundation with a skin-like satin finish. Oil-free, 12-hour wear, SPF 15.',
    sizeMl: 30,
    sizeType: 'full',
    images: [img('photo-1526947425960-945c6e72858f'), img('photo-1571781926291-c477ebfd024b')],
    shades: [
      { name: 'Ivory 10', colorHex: '#F3DCC3', images: [img('photo-1526947425960-945c6e72858f')], stock: 16 },
      { name: 'Sand 20', colorHex: '#E4C39A', images: [img('photo-1571781926291-c477ebfd024b')], stock: 21 },
      { name: 'Honey 30', colorHex: '#C99A68', images: [img('photo-1556228720-195a672e8a03')], stock: 13 },
      { name: 'Caramel 40', colorHex: '#A9744F', images: [img('photo-1620916566398-39f1143ab7be')], stock: 9 },
    ],
    stock: 59,
    inStock: true,
    isOffer: false,
    isAddon: false,
    isFeatured: true,
  },
  {
    name: 'Essential Brush Set (6 pcs)',
    brand: 'Elare Tools',
    category: 'makeup',
    subcategory: 'Bundles',
    price: 449,
    oldPrice: 599,
    description: 'Six soft synthetic brushes for face and eyes in a travel pouch. Everything you need, nothing you don\'t.',
    sizeMl: null,
    sizeType: 'full',
    images: [img('photo-1512496015851-a90fb38ba796'), img('photo-1522335789203-aabd1fc54bc9')],
    shades: [],
    stock: 28,
    inStock: true,
    isOffer: true,
    isAddon: false,
    isFeatured: false,
  },
  {
    name: 'Mini Lipstick — Nude Rose',
    brand: 'Elare Beauty',
    category: 'makeup',
    subcategory: 'Lips',
    price: 129,
    oldPrice: null,
    description: 'Our best-selling Nude Rose in a cute mini size. Perfect for your bag — or as a little extra treat.',
    sizeMl: null,
    sizeType: 'mini',
    images: [img('photo-1586495777744-4413f21062fa')],
    shades: [
      { name: 'Nude Rose', colorHex: '#C98A7D', images: [img('photo-1586495777744-4413f21062fa')], stock: 60 },
    ],
    stock: 60,
    inStock: true,
    isOffer: false,
    isAddon: true,
    isFeatured: false,
  },
  // ------------------------------ PERFUMES -----------------------------
  {
    name: 'Jasmine Bloom Eau de Parfum',
    brand: 'Elare Parfums',
    category: 'perfumes',
    subcategory: 'Floral',
    price: 1250,
    oldPrice: 1550,
    description: 'Egyptian jasmine, tuberose and a whisper of vanilla. Romantic, elegant, unforgettable.',
    sizeMl: 100,
    sizeType: 'full',
    images: [img('photo-1594035910387-fea47794261f'), img('photo-1541643600914-78b084683601')],
    shades: [],
    stock: 20,
    inStock: true,
    isOffer: true,
    isAddon: false,
    isFeatured: true,
  },
  {
    name: 'White Musk Eau de Parfum',
    brand: 'Elare Parfums',
    category: 'perfumes',
    subcategory: 'Musk',
    price: 890,
    oldPrice: null,
    description: 'Clean white musk wrapped in soft powdery notes. Your skin, but better — an everyday signature.',
    sizeMl: 50,
    sizeType: 'full',
    images: [img('photo-1592945403244-b3fbafd7f539')],
    shades: [],
    stock: 24,
    inStock: true,
    isOffer: false,
    isAddon: false,
    isFeatured: true,
  },
  {
    name: 'Royal Oud Eau de Parfum',
    brand: 'Elare Parfums',
    category: 'perfumes',
    subcategory: 'Oud',
    price: 1850,
    oldPrice: 2200,
    description: 'Rich Cambodian oud, amber and saffron. Deep, luxurious and long-lasting — for evenings that matter.',
    sizeMl: 100,
    sizeType: 'full',
    images: [img('photo-1541643600914-78b084683601'), img('photo-1592945403244-b3fbafd7f539')],
    shades: [],
    stock: 11,
    inStock: true,
    isOffer: true,
    isAddon: false,
    isFeatured: true,
  },
  {
    name: 'Citrus Breeze — Mini',
    brand: 'Elare Parfums',
    category: 'perfumes',
    subcategory: 'Fresh',
    price: 249,
    oldPrice: null,
    description: 'Bergamot, neroli and sea salt in a handbag-friendly mini. A fresh reset, anytime, anywhere.',
    sizeMl: 15,
    sizeType: 'mini',
    images: [img('photo-1556228720-195a672e8a03')],
    shades: [],
    stock: 45,
    inStock: true,
    isOffer: false,
    isAddon: true,
    isFeatured: false,
  },
  {
    name: 'Rose Musk — Mini',
    brand: 'Elare Parfums',
    category: 'perfumes',
    subcategory: 'Musk',
    price: 279,
    oldPrice: 349,
    description: 'Damask rose softened with white musk, in a 15 ml mini. Sweet, clean and perfect for layering.',
    sizeMl: 15,
    sizeType: 'mini',
    images: [img('photo-1594035910387-fea47794261f')],
    shades: [],
    stock: 38,
    inStock: true,
    isOffer: true,
    isAddon: true,
    isFeatured: false,
  },
  // ------------------------------ SKINCARE -----------------------------
  {
    name: 'Gentle Rose Cleanser', brand: 'ELARE', category: 'skincare', subcategory: 'Cleanser',
    price: 420, oldPrice: 520,
    description: 'A soft gel cleanser with rose water that melts away the day without stripping your skin.',
    sizeMl: 150, sizeType: 'full',
    images: [img('photo-1556228720-195a672e8a03'), img('photo-1571781926291-c477ebfd024b')],
    shades: [], stock: 26, inStock: true, isOffer: true, isAddon: false, isFeatured: true,
  },
  {
    name: 'Vitamin C Glow Serum', brand: 'ELARE', category: 'skincare', subcategory: 'Serum',
    price: 780, oldPrice: null,
    description: 'A brightening vitamin C serum for a fresh, even glow — a few drops, morning and night.',
    sizeMl: 30, sizeType: 'full',
    images: [img('photo-1620916566398-39f1143ab7be'), img('photo-1556228720-195a672e8a03')],
    shades: [], stock: 18, inStock: true, isOffer: false, isAddon: false, isFeatured: true,
  },
  {
    name: 'Cloud Whip Moisturizer', brand: 'ELARE', category: 'skincare', subcategory: 'Moisturizer',
    price: 560, oldPrice: 690,
    description: 'A whipped, cloud-light moisturizer that keeps skin soft, calm and comfortably hydrated all day.',
    sizeMl: 50, sizeType: 'full',
    images: [img('photo-1570172619644-dfd03ed5d881'), img('photo-1556228578-8c89e6adf883')],
    shades: [], stock: 22, inStock: true, isOffer: true, isAddon: true, isFeatured: false,
  },
  {
    name: 'Invisible SPF 50 Sunscreen', brand: 'ELARE', category: 'skincare', subcategory: 'Sunscreen',
    price: 480, oldPrice: null,
    description: 'Featherlight SPF 50 with no white cast — protection that sits beautifully under makeup.',
    sizeMl: 50, sizeType: 'full',
    images: [img('photo-1556228578-8c89e6adf883'), img('photo-1570172619644-dfd03ed5d881')],
    shades: [], stock: 31, inStock: true, isOffer: false, isAddon: true, isFeatured: true,
  },
  {
    name: 'Rose Petal Sheet Mask', brand: 'ELARE', category: 'skincare', subcategory: 'Mask',
    price: 150, oldPrice: 200,
    description: 'A soothing rose sheet mask for an instant drink of hydration — your 15-minute reset.',
    sizeMl: 25, sizeType: 'mini',
    images: [img('photo-1571781926291-c477ebfd024b'), img('photo-1596704017254-9b121068fb31')],
    shades: [], stock: 60, inStock: true, isOffer: true, isAddon: true, isFeatured: false,
  },
];

async function seed() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/elare-store';
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  console.log(`Connected to MongoDB: ${mongoose.connection.host}/${mongoose.connection.name}`);

  // Admin (upsert — also resets password to the env value)
  const email = (process.env.ADMIN_EMAIL || 'admin@elare.eg').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || 'admin123';
  const passwordHash = await bcrypt.hash(password, 10);
  await Admin.findOneAndUpdate(
    { email },
    { name: process.env.ADMIN_NAME || 'Elare Admin', email, passwordHash },
    { upsert: true, new: true, runValidators: true }
  );
  console.log(`Admin ready: ${email} (password from ADMIN_PASSWORD${process.env.ADMIN_PASSWORD ? '' : ', default admin123'})`);

  // Settings (create defaults only if missing — keep real numbers on re-seed)
  const settings = await Settings.getOrCreate();
  console.log(`Settings ready: shippingFee=${settings.shippingFee}, freeDeliveryThreshold=${settings.freeDeliveryThreshold}`);

  // Products (reset catalogue to samples)
  await Product.deleteMany({});
  const inserted = await Product.insertMany(products);
  console.log(`Seeded ${inserted.length} products (${inserted.filter((p) => p.category === 'makeup').length} makeup, ${inserted.filter((p) => p.category === 'perfumes').length} perfumes, ${inserted.filter((p) => p.category === 'skincare').length} skincare)`);

  await mongoose.disconnect();
  console.log('Seed complete.');
}

seed().catch(async (err) => {
  console.error(`Seed failed: ${err.message}`);
  console.error('Is MongoDB running and MONGO_URI correct in Backend/.env?');
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
