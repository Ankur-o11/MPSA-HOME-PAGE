import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import Admin from '../models/Admin.js';

const getJwtSecret = () => {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET environment variable is required in production.');
  }
  return 'mpsa_dev_secret_key_change_in_production';
};

export const loginAdmin = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        success: false,
        message: 'Database connection unavailable. Please verify MONGODB_URI and MongoDB Atlas Network Access.'
      });
    }

    const rawIdentifier = req.body.email || req.body.username || '';
    const { password } = req.body;

    if (!rawIdentifier || !password) {
      return res.status(400).json({ success: false, message: 'Invalid username or password.' });
    }

    const identifier = String(rawIdentifier).toLowerCase().trim();

    let admin = await Admin.findOne({ email: identifier });
    if (!admin && !identifier.includes('@')) {
      admin = await Admin.findOne({ name: new RegExp(`^${identifier.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') });
    }

    // Fallback: match against super_admin if email matches env
    const envAdminEmail = (process.env.ADMIN_EMAIL || '').toLowerCase().trim();
    const envAdminPassword = process.env.ADMIN_PASSWORD;

    if (!admin && envAdminEmail && identifier === envAdminEmail) {
      admin = await Admin.findOne({ role: 'super_admin' });
    }

    if (!admin) {
      return res.status(401).json({ success: false, message: 'Invalid username or password.' });
    }

    let isMatch = await admin.matchPassword(password);

    if ((!isMatch || admin.email !== identifier) && envAdminPassword && password === envAdminPassword && (!envAdminEmail || identifier === envAdminEmail)) {
      admin.passwordHash = await Admin.hashPassword(password);
      if (identifier.includes('@')) admin.email = identifier;
      await admin.save();
      isMatch = true;
    }

    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid username or password.' });
    }

    const token = jwt.sign(
      { id: admin._id, email: admin.email, role: admin.role },
      getJwtSecret(),
      { expiresIn: '7d' }
    );

    return res.json({
      success: true,
      message: 'Authentication successful',
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role
      }
    });
  } catch (error) {
    console.error('[Auth Login Error]', error.message);
    return res.status(500).json({ success: false, message: 'Server authentication error' });
  }
};

export const getMe = async (req, res) => {
  return res.json({
    success: true,
    admin: req.admin
  });
};

export const logoutAdmin = async (req, res) => {
  return res.json({
    success: true,
    message: 'Logged out successfully'
  });
};
