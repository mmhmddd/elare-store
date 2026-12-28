const path = require('path');
const fs = require('fs');
const multer = require('multer');

// Files land in Backend/uploads/ and are served statically at /uploads
// (see src/app.js). __dirname = Backend/src/controllers.
const os = require('os');
// Vercel filesystem is read-only except /tmp
const uploadDir = process.env.VERCEL ? path.join(os.tmpdir(), 'elare-uploads') : path.join(__dirname, '..', '..', 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const base = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9-_]/g, '-').slice(0, 40) || 'image';
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}-${base}${ext}`);
  },
});

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 10 }, // 5 MB each, max 10 per request
  fileFilter: (req, file, cb) => {
    if (ALLOWED_TYPES.includes(file.mimetype)) return cb(null, true);
    const err = new Error('Only image files are allowed (jpeg, png, webp, gif, avif)');
    err.statusCode = 400;
    return cb(err);
  },
});

// POST /api/upload  (admin, multipart field "images", multiple) -> { urls: [...] }
// URLs are absolute (scheme + host + /uploads/...) so the frontend can use
// them directly as <img src> even from a different origin.
function uploadImages(req, res) {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ message: 'No images uploaded. Send multipart form-data with field name "images".' });
  }
  const urls = req.files.map((f) => `${req.protocol}://${req.get('host')}/uploads/${f.filename}`);
  return res.status(201).json({ urls });
}

module.exports = { upload, uploadImages, uploadDir };
