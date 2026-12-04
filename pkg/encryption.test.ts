import { describe, it, expect, beforeAll } from "@jest/globals";
import { decrypt, encrypt } from "./encryption";
import crypto from "node:crypto";
import { toBase58 } from "../util/base58";

beforeAll(() => {
  global.crypto = crypto.webcrypto;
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
    const params = [toBase58(encrypted), key, toBase58(iv), 3] as const;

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
