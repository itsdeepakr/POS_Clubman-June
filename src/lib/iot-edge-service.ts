// IoT Edge Turnstile & Smart QR Service compliant with enterprise gate readers.
import { dpdpHash } from "./pii-vault";

// IoT secret sourced from env var for production; fallback for local dev only.
const IOT_SECRET =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_IOT_GATEWAY_SECRET) ||
  "RAKTIX-IOT-GATEWAY-SECRET-KEY-2026";

/**
 * Generates an expiring, cryptographically signed turnstile smart QR pass token.
 * Prevents screenshotted passcodes from allowing illegal entry.
 * Expire duration: 60 seconds.
 */
export async function generateSmartQRPass(
  memberId: string,
): Promise<{ token: string; expiresAt: number }> {
  const timestamp = Date.now();
  const expiresAt = timestamp + 60 * 1000; // 60s expiration

  // Create HMAC signature using salted SHA-256 hash primitive
  const signatureRaw = `${memberId}:${expiresAt}:${IOT_SECRET}`;
  const signatureHash = await dpdpHash(signatureRaw);

  // Packaged token structure RXTXQR:{memberId}:{expiresAt}:{shortSignature}
  const token = `RXTXQR:${memberId}:${expiresAt}:${signatureHash.substring(0, 16).toUpperCase()}`;
  return { token, expiresAt };
}

/**
 * Validates a turnstile smart QR pass token.
 * Used by ESP32, Android tablets, or gate readers at physical gates.
 */
export async function validateSmartQRPass(
  token: string,
): Promise<{ valid: boolean; memberId?: string; reason?: string }> {
  if (!token || !token.startsWith("RXTXQR:")) {
    return { valid: false, reason: "INVALID_FORMAT" };
  }

  const parts = token.split(":");
  if (parts.length !== 4) {
    return { valid: false, reason: "MALFORMED_TOKEN" };
  }

  const [_, memberId, expiresAtStr, signatureReceived] = parts;
  const expiresAt = Number(expiresAtStr);

  if (isNaN(expiresAt)) {
    return { valid: false, reason: "INVALID_EXPIRATION" };
  }

  if (Date.now() > expiresAt) {
    return { valid: false, reason: "PASS_EXPIRED" };
  }

  const signatureRaw = `${memberId}:${expiresAt}:${IOT_SECRET}`;
  const signatureHash = await dpdpHash(signatureRaw);
  const signatureExpected = signatureHash.substring(0, 16).toUpperCase();

  if (signatureReceived !== signatureExpected) {
    return { valid: false, reason: "SIGNATURE_MISMATCH" };
  }

  return { valid: true, memberId };
}
