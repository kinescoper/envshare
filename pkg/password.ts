export type PasswordCriterion = { label: string; met: boolean };
export type PasswordStrength = "weak" | "medium" | "strong";

export const MIN_PASSWORD_LENGTH = 12;

const LOWER = "abcdefghijklmnopqrstuvwxyz";
const UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const DIGITS = "0123456789";
const SYMBOLS = "!@#$%^&*()-_=+[]{};:,.?";

export function passwordCriteria(password: string): PasswordCriterion[] {
  return [
    { label: `At least ${MIN_PASSWORD_LENGTH} characters`, met: password.length >= MIN_PASSWORD_LENGTH },
    { label: "Lowercase letter", met: /[a-z]/.test(password) },
    { label: "Uppercase letter", met: /[A-Z]/.test(password) },
    { label: "Number", met: /[0-9]/.test(password) },
    { label: "Symbol", met: /[^a-zA-Z0-9]/.test(password) },
  ];
}

export function passwordStrength(password: string): PasswordStrength {
  const score = passwordCriteria(password).filter((c) => c.met).length;
  if (score <= 2) return "weak";
  if (score <= 4) return "medium";
  return "strong";
}

/**
 * Uniform random index in [0, max) using rejection sampling to avoid modulo bias.
 */
function randomIndex(max: number): number {
  const limit = Math.floor(0x100000000 / max) * max;
  const buf = new Uint32Array(1);
  do {
    crypto.getRandomValues(buf);
  } while (buf[0] >= limit);
  return buf[0] % max;
}

/**
 * Generates a random password that contains every character class.
 */
export function generatePassword(length = 20): string {
  const classes = [LOWER, UPPER, DIGITS, SYMBOLS];
  const all = classes.join("");
  const chars = classes.map((c) => c[randomIndex(c.length)]);
  while (chars.length < length) {
    chars.push(all[randomIndex(all.length)]);
  }
  // Fisher-Yates, so the guaranteed characters are not always at the start
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
}
