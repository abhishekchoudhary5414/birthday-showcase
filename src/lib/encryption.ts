import crypto from 'crypto';

const ALGORITHM = 'aes-256-gcm';

function getKey(secretEnvName: string): Buffer {
  const raw =
    process.env[secretEnvName] ||
    process.env.SESSION_SECRET ||
    'fallback-dev-key-must-be-replaced-in-prod-32b';
  return crypto.createHash('sha256').update(raw).digest();
}

export function encryptToken(
  plainText: string,
  secretEnvName = 'GOOGLE_DRIVE_TOKEN_ENCRYPTION_KEY'
): string {
  const key = getKey(secretEnvName);
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  const encrypted = Buffer.concat([cipher.update(plainText, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString('hex')}:${tag.toString('hex')}:${encrypted.toString('hex')}`;
}

export function decryptToken(
  cipherText: string,
  secretEnvName = 'GOOGLE_DRIVE_TOKEN_ENCRYPTION_KEY'
): string {
  const [ivHex, tagHex, dataHex] = cipherText.split(':');
  if (!ivHex || !tagHex || !dataHex) {
    throw new Error('Invalid encrypted token format');
  }
  const key = getKey(secretEnvName);
  const decipher = crypto.createDecipheriv(ALGORITHM, key, Buffer.from(ivHex, 'hex'));
  decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(dataHex, 'hex')),
    decipher.final(),
  ]);
  return decrypted.toString('utf8');
}
