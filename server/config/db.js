import mongoose from 'mongoose';
import dns from 'dns';

// Fix Windows DNS resolution issue for MongoDB Atlas SRV lookup
if (dns.setDefaultResultOrder) {
  dns.setDefaultResultOrder('ipv4first');
}
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch (e) {
  // fallback
}

import Admin from '../models/Admin.js';
import { ensureDefaultWebsiteCards } from './defaultWebsiteCards.js';
import { ensureDefaultStudentCards } from './defaultStudentCards.js';
import { ensureDefaultAdvantages } from './defaultAdvantages.js';

let lastDbError = null;

export const getDbStatus = () => ({
  connected: mongoose.connection.readyState === 1,
  readyState: mongoose.connection.readyState,
  error: mongoose.connection.readyState === 1 ? null : lastDbError
});

export const syncAdminCredentials = async () => {
  try {
    const adminEmail = (process.env.ADMIN_EMAIL || 'admin@mpsaschool.edu.in').toLowerCase().trim();
    const adminPassword = process.env.ADMIN_PASSWORD;
    const adminName = process.env.ADMIN_NAME || 'MPSA Administrator';

    if (!adminPassword) return;

    let admin = await Admin.findOne({ email: adminEmail }) || await Admin.findOne({ role: 'super_admin' });
    const passwordHash = await Admin.hashPassword(adminPassword);

    if (!admin) {
      admin = new Admin({ name: adminName, email: adminEmail, passwordHash, role: 'super_admin' });
      await admin.save();
      console.log('[Admin Sync] Created initial super admin in MongoDB Atlas.');
    } else {
      const isMatch = await admin.matchPassword(adminPassword);
      if (!isMatch || admin.email !== adminEmail) {
        admin.name = adminName;
        admin.email = adminEmail;
        admin.passwordHash = passwordHash;
        await admin.save();
        console.log('[Admin Sync] Synchronized admin credentials in MongoDB Atlas with .env');
      }
    }
  } catch (err) {
    console.warn('[Admin Sync Warning]', err.message);
  }
};

export const connectDB = async () => {
  try {
    if (mongoose.connection.readyState >= 1) {
      return mongoose.connection;
    }

    const connStr = process.env.MONGODB_URI;
    if (!connStr) {
      lastDbError = 'MONGODB_URI is not defined in environment variables.';
      console.warn(`MongoDB Warning: ${lastDbError}`);
      return;
    }

    const conn = await mongoose.connect(connStr, {
      dbName: 'mpsa_home_page' // Explicitly targets separate mpsa_home_page DB
    });

    lastDbError = null;
    console.log(`[MongoDB Atlas] Connected successfully.`);
    console.log(`[MongoDB Atlas] Active Database Target: "${conn.connection.name}"`);
    
    if (conn.connection.name !== 'mpsa_home_page') {
      console.warn(`[Database Warning] Connected to "${conn.connection.name}" instead of "mpsa_home_page".`);
    }

    await syncAdminCredentials();
    await ensureDefaultWebsiteCards();
    await ensureDefaultStudentCards();
    await ensureDefaultAdvantages();
  } catch (error) {
    lastDbError = error.message || 'MongoDB connection failed';
    console.warn(`[MongoDB Connection Warning] ${lastDbError}. Server will continue running.`);
  }
};
