import crypto from 'crypto';

const SESSION_SECRET = process.env.SESSION_SECRET || 'a-very-long-and-secure-fallback-session-secret-key-32-chars';
const COOKIE_NAME = 'mindtrack_session';

const getEncryptionKey = () => crypto.scryptSync(SESSION_SECRET, 'mindtrack-salt', 32);

/**
 * Encrypts session data into a secure token.
 */
export function encryptSession(sessionObj) {
  const payload = JSON.stringify({
    ...sessionObj,
    expires: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 days
  });
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv('aes-256-gcm', getEncryptionKey(), iv);
  
  let encrypted = cipher.update(payload, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  const authTag = cipher.getAuthTag().toString('hex');
  
  return `${iv.toString('hex')}:${encrypted}:${authTag}`;
}

/**
 * Decrypts a secure session token back to data.
 */
export function decryptSession(token) {
  try {
    if (!token) return null;
    const [ivHex, encryptedHex, authTagHex] = token.split(':');
    if (!ivHex || !encryptedHex || !authTagHex) return null;
    
    const iv = Buffer.from(ivHex, 'hex');
    const authTag = Buffer.from(authTagHex, 'hex');
    
    const decipher = crypto.createDecipheriv('aes-256-gcm', getEncryptionKey(), iv);
    decipher.setAuthTag(authTag);
    
    let decrypted = decipher.update(encryptedHex, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    const session = JSON.parse(decrypted);
    if (Date.now() > session.expires) {
      return null;
    }
    return session;
  } catch (error) {
    return null;
  }
}

/**
 * Gets the current session from headers/cookies.
 */
export async function getSession() {
  try {
    const { cookies } = await import('next/headers');
    const cookieStore = cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    return decryptSession(token);
  } catch (e) {
    return null;
  }
}

/**
 * Sets the session cookie.
 */
export async function setSessionCookie(sessionObj) {
  const token = encryptSession(sessionObj);
  const { cookies } = await import('next/headers');
  const cookieStore = cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: '/',
  });
}

/**
 * Clears the session cookie.
 */
export async function clearSessionCookie() {
  const { cookies } = await import('next/headers');
  const cookieStore = cookies();
  cookieStore.delete(COOKIE_NAME);
}
