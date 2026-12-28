const express = require('express');
const { requireAdmin } = require('../middleware/auth');
const { getSettings, updateSettings } = require('../controllers/settingsController');

const router = express.Router();

router.get('/', getSettings);
router.put('/', requireAdmin, updateSettings);

module.exports = router;
