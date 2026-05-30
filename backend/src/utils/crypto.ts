import crypto from 'crypto';

const ALGORITHM = 'aes-256-cbc';

function getKeyAndIv(): { key: Buffer; iv: Buffer } {
  const keyHex = process.env.ENCRYPTION_KEY;
  const ivHex = process.env.ENCRYPTION_IV;
  if (!keyHex || !ivHex) {
    throw new Error('ENCRYPTION_KEY and ENCRYPTION_IV must be set in environment');
  }
  return {
    key: Buffer.from(keyHex, 'hex'),
    iv: Buffer.from(ivHex, 'hex'),
  };
}

export function encrypt(text: string): string {
  const { key, iv } = getKeyAndIv();
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return encrypted;
}

export function decrypt(encryptedText: string): string {
  const { key, iv } = getKeyAndIv();
  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
}

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function generateSecureToken(bytes: number = 32): string {
  return crypto.randomBytes(bytes).toString('hex');
}
