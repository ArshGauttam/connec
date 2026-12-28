import crypto from "node:crypto";

const HASH_SALT = process.env.CONNEC_PHONE_SALT || "connec-alumni-mvp-salt-v1";

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(":")) return false;
  const [salt, keyHex] = storedHash.split(":");
  const keyBuf = Buffer.from(keyHex, "hex");
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

export function normalizePhone(raw) {
  if (!raw) return "";
  const digits = String(raw).replace(/\D/g, "");
  if (digits.length < 7) return "";
  return digits.slice(-10);
}

export function hashPhone(raw) {
  const norm = normalizePhone(raw);
  if (!norm) return null;
  return crypto.createHmac("sha256", HASH_SALT).update(norm).digest("hex");
}

export function createSessionToken() {
  return crypto.randomBytes(32).toString("hex");
}
