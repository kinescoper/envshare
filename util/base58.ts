import baseX from "base-x";

const alphabet = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";

export const toBase58 = (b: Uint8Array) => baseX(alphabet).encode(b);

// copy into a plain ArrayBuffer backed array, which WebCrypto requires
export const fromBase58 = (s: string) => new Uint8Array(baseX(alphabet).decode(s));
