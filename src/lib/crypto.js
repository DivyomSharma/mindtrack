import crypto from 'crypto';

/**
 * Hash a password using scrypt with a unique salt.
 * @param {string} password 
 * @returns {string} The salt and hash joined by a colon.
 */
export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

/**
 * Verify a password against a stored salt and hash.
 * @param {string} password 
 * @param {string} storedPasswordHash 
 * @returns {boolean} True if password matches.
 */
export function verifyPassword(password, storedPasswordHash) {
  if (!storedPasswordHash || !storedPasswordHash.includes(':')) {
    return false;
  }
  const [salt, hash] = storedPasswordHash.split(':');
  const verifyHash = crypto.scryptSync(password, salt, 64).toString('hex');
  return hash === verifyHash;
}
