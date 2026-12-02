import { encryptToken, decryptToken } from '@/lib/encryption';

export function encryptStreamKey(streamKey: string) {
  return encryptToken(streamKey, 'GOOGLE_TOKEN_ENCRYPTION_KEY');
}

export function decryptStreamKey(cipherText: string) {
  try {
    return decryptToken(cipherText);
  } catch {
    try {
      return decryptToken(cipherText, 'GOOGLE_TOKEN_ENCRYPTION_KEY');
    } catch {
      return decryptToken(cipherText, 'YOUTUBE_TOKEN_ENCRYPTION_KEY');
    }
  }
}
