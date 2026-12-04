import crypto from 'node:crypto';

let warnedMissingJwtSecret = false;

/**
 * Resolves the JWT signing secret cleanly.
 * Uses process.env.JWT_SECRET when set. If omitted in production where a private
 * MONGODB_URI exists, derives a deterministic 256-bit HMAC key from MONGODB_URI
 * so authentication stays unforgeable without exposing any static key in source.
 */
export const getJwtSecret = () => {
  const configured = process.env.JWT_SECRET?.trim();
  if (configured) return configured;

  const dbUri = process.env.MONGODB_URI?.trim();
  if (dbUri) {
    if (!warnedMissingJwtSecret) {
      warnedMissingJwtSecret = true;
      console.warn('[Auth Config] JWT_SECRET not set; using HMAC key derived from MONGODB_URI. Set JWT_SECRET in production environment variables.');
    }
    return crypto.createHmac('sha256', 'mpsa-jwt-signing-key-v1').update(dbUri).digest('hex');
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET environment variable is required in production.');
  }

  return 'mpsa_dev_secret_key_change_in_production';
};
