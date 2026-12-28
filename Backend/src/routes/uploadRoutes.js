const express = require('express');
const { requireAdmin } = require('../middleware/auth');
const { upload, uploadImages } = require('../controllers/uploadController');

const router = express.Router();

// Multipart field name: "images" (multiple files)
router.post('/', requireAdmin, upload.array('images', 10), uploadImages);

// Public: customer payment screenshot at checkout (single image, field "images")
router.post('/payment', upload.array('images', 1), uploadImages);

module.exports = router;
