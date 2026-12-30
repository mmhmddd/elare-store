const mongoose = require('mongoose');

// Singleton: exactly one document, identified by key: 'main'.
const settingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'main', unique: true },
    instapayNumber: { type: String, trim: true, default: '' },
    instapayQr: { type: String, trim: true, default: '' }, // image URL
    instapayLink: { type: String, trim: true, default: '' }, // https://ipn.eg/S/... payment link
    vodafoneNumber: { type: String, trim: true, default: '' },
    vodafoneQr: { type: String, trim: true, default: '' }, // image URL
    vodafoneLink: { type: String, trim: true, default: '' }, // optional custom link; otherwise USSD dial link is built
    shippingFee: { type: Number, default: 60, min: [0, 'shippingFee cannot be negative'] },
    freeDeliveryThreshold: { type: Number, default: 1500, min: [0, 'freeDeliveryThreshold cannot be negative'] },
    whatsapp: { type: String, trim: true, default: '' },
    instagram: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

const DEFAULT_SETTINGS = {
  key: 'main',
  instapayNumber: '01000000000',
  instapayQr: '',
  instapayLink: '',
  vodafoneNumber: '01000000000',
  vodafoneQr: '',
  vodafoneLink: '',
  shippingFee: 60,
  freeDeliveryThreshold: 1500,
  whatsapp: '01000000000',
  instagram: 'https://www.instagram.com/elare',
};

// Fetch the singleton, creating it with defaults on first use.
settingsSchema.statics.getOrCreate = async function getOrCreate() {
  let settings = await this.findOne({ key: 'main' });
  if (!settings) settings = await this.create(DEFAULT_SETTINGS);
  return settings;
};

const Settings = mongoose.model('Settings', settingsSchema);
Settings.DEFAULT_SETTINGS = DEFAULT_SETTINGS;

module.exports = Settings;
