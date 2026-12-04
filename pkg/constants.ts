export const ID_LENGTH = 16;
export const ENCRYPTION_KEY_LENGTH = 128;
export const LATEST_KEY_VERSION = 2;
/**
 * Same as version 2 (AES-GCM), but the secret additionally requires a password to decrypt.
 */
export const PASSWORD_KEY_VERSION = 3;
export const PBKDF2_ITERATIONS = 600_000;
