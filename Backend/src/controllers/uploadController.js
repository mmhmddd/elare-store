const path = require('path');
const fs = require('fs');
const os = require('os');
const multer = require('multer');
const { v2: cloudinary } = require('cloudinary');

// Cloudinary is the durable store for product images and payment
// screenshots (Vercel filesystem is ephemeral). When CLOUDINARY_* env
// vars are missing (local dev), files fall back to Backend/uploads/.
const cloudinaryConfigured = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET
);
if (cloudinaryConfigured) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

const uploadDir = process.env.VERCEL ? path.join(os.tmpdir(), 'elare-uploads') : path.join(__dirname, '..', '..', 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 10 },
  fileFilter: (req, file, cb) => {
    if (ALLOWED_TYPES.includes(file.mimetype)) return cb(null, true);
    const err = new Error('Only image files are allowed (jpeg, png, webp, gif, avif)');
    err.statusCode = 400;
    return cb(err);
  },
});

function safeBase(originalname) {
  const ext = path.extname(originalname).toLowerCase();
  const base = path.basename(originalname, ext).replace(/[^a-zA-Z0-9-_]/g, '-').slice(0, 40) || 'image';
  return { base, ext };
}

function uploadToCloudinary(file, folder) {
  const { base } = safeBase(file.originalname);
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, public_id: `${Date.now()}-${Math.round(Math.random() * 1e9)}-${base}`, resource_type: 'image' },
      (err, result) => (err ? reject(err) : resolve(result.secure_url))
    );
    stream.end(file.buffer);
  });
}

function saveToDisk(req, file) {
  const { base, ext } = safeBase(file.originalname);
  const filename = `${Date.now()}-${Math.round(Math.random() * 1e9)}-${base}${ext}`;
  fs.writeFileSync(path.join(uploadDir, filename), file.buffer);
  return `${req.protocol}://${req.get('host')}/uploads/${filename}`;
}

// POST /api/upload (admin) and POST /api/upload/payment (public checkout
// screenshot). Multipart field "images" -> { urls: [...] }
async function uploadImages(req, res, next) {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'No images uploaded. Send multipart form-data with field name "images".' });
    }
    const isPayment = req.originalUrl.includes('/payment');
    const folder = isPayment ? 'elare/payment-screenshots' : 'elare/products';
    const urls = cloudinaryConfigured
      ? await Promise.all(req.files.map((f) => uploadToCloudinary(f, folder)))
      : req.files.map((f) => saveToDisk(req, f));
    return res.status(201).json({ urls, storage: cloudinaryConfigured ? 'cloudinary' : 'disk' });
  } catch (err) {
    return next(err);
  }
}

module.exports = { upload, uploadImages, uploadDir, cloudinaryConfigured };
