/**
 * Cryptographic utility vault for securing Personal Identifiable Information (PII).
 * In compliance with the Indian Digital Personal Data Protection (DPDP) Act 2026.
 * Implements high-performance AES-GCM-256 encryption and deterministic SHA-256 salted hashing.
 */

// Salt and key sourced from environment variables for production security.
// Fallback values are ONLY for local development — production MUST set these env vars.
const DPDP_SALT =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_DPDP_SALT) ||
  "RAKTIX-DPDP-SALT-2026-IMMUTABLE";

const DEFAULT_KEY_PHRASE =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_DPDP_KEY_PHRASE) ||
  "raktix-group-lifestyle-secure-enclave-key-2026";

/**
 * Derives a cryptographic key from a password phrase using PBKDF2.
 */
async function deriveKey(phrase: string, salt: string): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const rawKey = await window.crypto.subtle.importKey(
    "raw",
    enc.encode(phrase),
    { name: "PBKDF2" },
    false,
    ["deriveKey"],
  );

  return window.crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: enc.encode(salt),
      iterations: 100000,
      hash: "SHA-256",
    },
    rawKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

/**
 * Generates a deterministic SHA-256 salted hash of a PII field (e.g., Aadhaar number or phone).
 * Allows index matching in remote servers without exposing raw PII in plaintext.
 */
export async function dpdpHash(text: string): Promise<string> {
  if (!text) return "";
  const enc = new TextEncoder();
  const data = enc.encode(text.trim() + ":" + DPDP_SALT);
  const hashBuffer = await window.crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Encrypts cleartext using AES-GCM-256. Returns a base64 encoded payload package (IV + ciphertext).
 */
export async function dpdpEncrypt(cleartext: string, customPhrase?: string): Promise<string> {
  if (!cleartext) return "";
  try {
    const enc = new TextEncoder();
    const key = await deriveKey(customPhrase || DEFAULT_KEY_PHRASE, DPDP_SALT);

    // Generate a secure 12-byte initialization vector (IV)
    const iv = window.crypto.getRandomValues(new Uint8Array(12));

    const ciphertextBuffer = await window.crypto.subtle.encrypt(
      { name: "AES-GCM", iv },
      key,
      enc.encode(cleartext.trim()),
    );

    // Package as IV + Ciphertext in base64
    const packaged = {
      iv: Array.from(iv),
      ciphertext: Array.from(new Uint8Array(ciphertextBuffer)),
    };

    return btoa(JSON.stringify(packaged));
  } catch (error) {
    console.error("DPDP Encryption failed:", error);
    return "";
  }
}

/**
 * Decrypts a packaged base64 AES-GCM string back into Cleartext.
 */
export async function dpdpDecrypt(packagedBase64: string, customPhrase?: string): Promise<string> {
  if (!packagedBase64) return "";
  try {
    const dec = new TextDecoder();
    const key = await deriveKey(customPhrase || DEFAULT_KEY_PHRASE, DPDP_SALT);

    const { iv, ciphertext } = JSON.parse(atob(packagedBase64));
    const ivArray = new Uint8Array(iv);
    const ciphertextArray = new Uint8Array(ciphertext);

    const cleartextBuffer = await window.crypto.subtle.decrypt(
      { name: "AES-GCM", iv: ivArray },
      key,
      ciphertextArray,
    );

    return dec.decode(cleartextBuffer);
  } catch (error) {
    console.warn("DPDP Decryption failed (invalid key or payload):", error);
    return "";
  }
}
