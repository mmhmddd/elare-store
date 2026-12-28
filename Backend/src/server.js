require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

async function start() {
  await connectDB(); // logs and continues if MongoDB is unreachable
  app.listen(PORT, () => {
    console.log(`Elare API running on http://localhost:${PORT}`);
    console.log(`Health check: http://localhost:${PORT}/api/health`);
  });
}

if (process.env.VERCEL) { module.exports = app; } else { start(); }
