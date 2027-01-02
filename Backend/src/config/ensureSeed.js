const bcrypt = require('bcryptjs');
const Admin = require('../models/Admin');
const Settings = require('../models/Settings');
const Product = require('../models/Product');

let seeding = null;

// First-boot seed only: fills an empty database (admin, settings,
// sample products) so a freshly connected Atlas cluster serves the
// store immediately. Never touches existing data.
async function ensureSeed() {
  if (seeding) return seeding;
  seeding = (async () => {
    const [productCount, adminCount] = await Promise.all([
      Product.countDocuments(),
      Admin.countDocuments(),
    ]);
    if (adminCount === 0) {
      const email = (process.env.ADMIN_EMAIL || 'admin@elare.eg').trim().toLowerCase();
      const passwordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'admin123', 10);
      await Admin.create({ name: process.env.ADMIN_NAME || 'Elare Admin', email, passwordHash });
      console.log(`Seeded admin: ${email}`);
    }
    await Settings.getOrCreate();
    if (productCount === 0) {
      const { products } = require('../../seed');
      const inserted = await Product.insertMany(products);
      console.log(`Seeded ${inserted.length} products on first boot`);
    }
  })().catch((err) => {
    console.error(`First-boot seed failed: ${err.message}`);
    seeding = null;
  });
  return seeding;
}

module.exports = ensureSeed;
