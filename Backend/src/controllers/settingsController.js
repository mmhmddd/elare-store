const Settings = require('../models/Settings');
const asyncHandler = require('../utils/asyncHandler');

const SETTINGS_FIELDS = [
  'instapayNumber', 'instapayQr', 'instapayLink', 'vodafoneNumber', 'vodafoneQr', 'vodafoneLink',
  'shippingFee', 'freeDeliveryThreshold', 'whatsapp', 'instagram',
];

// GET /api/settings  (public — checkout needs payment numbers + shipping)
const getSettings = asyncHandler(async (req, res) => {
  const settings = await Settings.getOrCreate();
  res.json(settings);
});

// PUT /api/settings  (admin)
const updateSettings = asyncHandler(async (req, res) => {
  const data = {};
  for (const field of SETTINGS_FIELDS) {
    if (req.body && req.body[field] !== undefined) data[field] = req.body[field];
  }
  const settings = await Settings.findOneAndUpdate(
    { key: 'main' },
    { $set: data, $setOnInsert: { key: 'main' } },
    { new: true, upsert: true, runValidators: true }
  );
  res.json(settings);
});

module.exports = { getSettings, updateSettings };
