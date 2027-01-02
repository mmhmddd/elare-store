const path = require('path');
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.set('trust proxy', 1); // correct req.protocol behind a reverse proxy (upload URLs)

// CORS: allow all origins in dev; set CLIENT_URL (comma-separated) to restrict.
const clientUrls = (process.env.CLIENT_URL || '').split(',').map((s) => s.trim()).filter(Boolean);
app.use(cors(clientUrls.length ? { origin: clientUrls } : undefined));

app.use(express.json({ limit: '2mb' }));
if (process.env.VERCEL && process.env.MONGO_URI) { require('./config/db')(); }
app.use(express.urlencoded({ extended: true }));

// Uploaded images: Backend/uploads/ served at /uploads/<filename>
const os = require('os');
app.use('/uploads', express.static(process.env.VERCEL ? path.join(os.tmpdir(), 'elare-uploads') : path.join(__dirname, '..', 'uploads')));

app.get('/', (req, res) => res.json({ name: 'Elare Store API', status: 'ok' }));
app.get('/api/health', (req, res) => {
  const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  res.json({ status: 'ok', db: states[mongoose.connection.readyState] || 'unknown', cloudinary: Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET) });
});

app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/settings', require('./routes/settingsRoutes'));
app.use('/api/upload', require('./routes/uploadRoutes'));
app.use('/api/pre-orders', require('./routes/preOrderRoutes'));

app.use(notFound);
app.use(errorHandler);

module.exports = app;
