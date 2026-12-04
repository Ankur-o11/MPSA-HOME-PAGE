import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';
import { getJwtSecret } from '../config/jwt.js';

export const protectAdmin = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.headers['x-auth-token']) {
      token = req.headers['x-auth-token'];
    }

    if (!token) {
      return res.status(401).json({ success: false, message: '401 Unauthorized: Access token missing' });
    }

    const decoded = jwt.verify(token, getJwtSecret());

    const admin = await Admin.findById(decoded.id).select('-passwordHash');
    if (!admin) {
      return res.status(401).json({ success: false, message: '401 Unauthorized: Administrator account not found' });
    }

    req.admin = admin;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: '401 Unauthorized: Invalid or expired authentication token' });
  }
};
