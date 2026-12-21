import { fromBase58 } from "../util/base58";
import { AES_KEY_LENGTH, PBKDF2_ITERATIONS } from "./constants";

export async function generateKey() {
  return await crypto.subtle.generateKey(
    {
      name: "AES-GCM",
      length: AES_KEY_LENGTH,
    },
    true,
    ["encrypt", "decrypt"],
  );
}

/**
 * Combines the key from the url with a key derived from the password, so both are required to decrypt.
 * The derived key has the same length as the url key, so older 128 bit links keep working.
 */
async function derivePasswordKey(keyData: Uint8Array, password: string, salt: Uint8Array): Promise<CryptoKey> {
  const passwordKey = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, [
    "deriveBits",
  ]);
  const passwordBits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: new Uint8Array(salt), iterations: PBKDF2_ITERATIONS, hash: "SHA-256" },
    passwordKey,
    256,
  );

  const ikm = await crypto.subtle.importKey(
    "raw",
    new Uint8Array([...keyData, ...new Uint8Array(passwordBits)]),
    "HKDF",
    false,
    ["deriveKey"],
  );
  return await crypto.subtle.deriveKey(
    { name: "HKDF", hash: "SHA-256", salt: new Uint8Array(salt), info: new TextEncoder().encode("envshare-password") },
    ikm,
    { name: "AES-GCM", length: keyData.length * 8 },
    false,
    ["encrypt", "decrypt"],
  );
}

export async function encrypt(
  text: string,
  password?: string,
): Promise<{ encrypted: Uint8Array; iv: Uint8Array; key: Uint8Array; salt?: Uint8Array }> {
  const key = await generateKey();
  const exportedKey = new Uint8Array(await crypto.subtle.exportKey("raw", key));

  let salt: Uint8Array | undefined;
  let encryptionKey = key;
  if (password) {
    salt = crypto.getRandomValues(new Uint8Array(16));
    encryptionKey = await derivePasswordKey(exportedKey, password, salt);
  }

  // 96 bit IV is the recommended size for AES-GCM
  const iv = crypto.getRandomValues(new Uint8Array(12));

  const encryptedBuffer = await crypto.subtle.encrypt(
    {
      name: "AES-GCM",
      iv,
    },
    encryptionKey,
    new TextEncoder().encode(text),
  );

  return {
    encrypted: new Uint8Array(encryptedBuffer),
    key: exportedKey,
    iv,
    salt,
  };
}

export async function decrypt(
  encrypted: string,
  keyData: Uint8Array,
  iv: string,
  keyVersion: number,
  passwordProtection?: { password: string; salt: string },
): Promise<string> {
  const algorithm = keyVersion === 1 ? "AES-CBC" : "AES-GCM";

  const key = passwordProtection
    ? await derivePasswordKey(keyData, passwordProtection.password, fromBase58(passwordProtection.salt))
    : await crypto.subtle.importKey("raw", new Uint8Array(keyData), { name: algorithm }, false, ["decrypt"]);

  const decrypted = await crypto.subtle.decrypt(
    {
      name: algorithm,
      iv: fromBase58(iv),
    },
    key,
    fromBase58(encrypted),
  );

  return new TextDecoder().decode(decrypted);
}
