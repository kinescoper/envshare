import { describe, it, expect, beforeAll } from "@jest/globals";
import { decrypt, encrypt } from "./encryption";
import crypto from "node:crypto";
import { fromBase58, toBase58 } from "../util/base58";

beforeAll(() => {
  global.crypto = crypto.webcrypto as unknown as Crypto;
});
describe("aes", () => {
  it("encrypts and decrypts correctly", async () => {
    for (let i = 0; i < 500; i++) {
      const buf = new Uint8Array(Math.ceil(Math.random() * 10 * i));
      crypto.getRandomValues(buf);

      const text = toBase58(buf);

      const { encrypted, key, iv } = await encrypt(text);

      const decrypted = await decrypt(toBase58(encrypted), key, toBase58(iv), 2);

      expect(decrypted).toEqual(text);
    }
  }, 30_000);
});

describe("password protection", () => {
  it("decrypts only with the correct password", async () => {
    const text = "DATABASE_URL=postgres://postgres:postgres@localhost:5432/postgres";
    const { encrypted, key, iv, salt } = await encrypt(text, "correct horse");
    expect(salt).toBeDefined();
    const params = [toBase58(encrypted), key, toBase58(iv), 5] as const;

    expect(await decrypt(...params, { password: "correct horse", salt: toBase58(salt!) })).toEqual(text);
    await expect(decrypt(...params, { password: "wrong", salt: toBase58(salt!) })).rejects.toThrow();
    // url key alone is not enough
    await expect(decrypt(...params)).rejects.toThrow();
  }, 30_000);

  it("does not add a salt without password", async () => {
    const { salt } = await encrypt("hello");
    expect(salt).toBeUndefined();
  });
});

describe("aes-256", () => {
  it("uses 256 bit keys and 96 bit IVs", async () => {
    const { key, iv } = await encrypt("hello");
    expect(key.length).toEqual(32);
    expect(iv.length).toEqual(12);
  });
});

describe("backwards compatibility", () => {
  // produced by the previous AES-128 implementation
  it("decrypts version 2 links", async () => {
    const decrypted = await decrypt(
      "GGfwgui6YAW29BK8stHWgB7Lh1jreLsfcKwVgkEPbMGP",
      fromBase58("QvWeodppo5cGoRAtwxwgtu"),
      "KLraUfkfbyYDB2JwuYgaZW",
      2,
    );
    expect(decrypted).toEqual("legacy-v2-secret");
  });

  it("decrypts version 3 password links", async () => {
    const decrypted = await decrypt(
      "F5s4nCN7f3Jm1YaKsoVqJMzQ9Q4LM2Agye4Fh99mNknd",
      fromBase58("4NUi7AT6UWbKYagPcSetc9"),
      "PTqp6Sy6iXsGAGyeFKP4yR",
      3,
      { password: "legacy-pass", salt: "EnANXowGrPy9kVXB6SPTfj" },
    );
    expect(decrypted).toEqual("legacy-v3-secret");
  }, 30_000);
});
