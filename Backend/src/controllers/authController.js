const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const asyncHandler = require('../utils/asyncHandler');

// POST /api/auth/login  Body: { email, password } -> { token, admin: { email, name } }
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ message: 'email and password are required' });
  }
  if (!process.env.JWT_SECRET) {
    return res.status(500).json({ message: 'JWT_SECRET is not configured on the server' });
  }

  const admin = await Admin.findOne({ email: String(email).trim().toLowerCase() });
  // Same message either way so we don't reveal which emails exist.
  if (!admin || !(await bcrypt.compare(String(password), admin.passwordHash))) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  const token = jwt.sign(
    { id: admin._id, email: admin.email, name: admin.name, role: 'admin' },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

  return res.json({ token, admin: { email: admin.email, name: admin.name } });
});

module.exports = { login };
