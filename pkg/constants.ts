export const ID_LENGTH = 16;
export const ENCRYPTION_KEY_LENGTH = 128;
/**
 * 1: AES-CBC, 2: AES-128-GCM, 3: AES-128-GCM + password.
 * 4: AES-256-GCM, 5: AES-256-GCM + password. 256 bit keys keep ~128 bit security against quantum attacks (Grover).
 */
export const LATEST_KEY_VERSION = 4;
export const PASSWORD_KEY_VERSION = 5;
export const PASSWORD_KEY_VERSIONS = [3, 5];
export const AES_KEY_LENGTH = 256;
export const PBKDF2_ITERATIONS = 600_000;
