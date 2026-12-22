import { describe, it, expect, beforeAll } from "@jest/globals";
import { generatePassword, passwordCriteria, passwordStrength } from "./password";
import crypto from "node:crypto";

beforeAll(() => {
  global.crypto = crypto.webcrypto as unknown as Crypto;
});
describe("password strength", () => {
  it("rates passwords", () => {
    expect(passwordStrength("")).toEqual("weak");
    expect(passwordStrength("abcdef")).toEqual("weak");
    expect(passwordStrength("abcdefABC123")).toEqual("medium");
    expect(passwordStrength("abcdefABC12!")).toEqual("strong");
  });

  it("lists unmet criteria", () => {
    const unmet = passwordCriteria("abc").filter((c) => !c.met);
    expect(unmet.length).toEqual(4);
  });
});

describe("password generator", () => {
  it("generates strong, unique passwords", () => {
    const seen = new Set<string>();
    for (let i = 0; i < 1000; i++) {
      const p = generatePassword();
      expect(p.length).toEqual(20);
      expect(passwordStrength(p)).toEqual("strong");
      seen.add(p);
    }
    expect(seen.size).toEqual(1000);
  });
});
