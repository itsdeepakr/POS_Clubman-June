/**
 * Cryptographic append-only immutable audit trail logger.
 * Chans override logs (voids, custom discounts, drawer opens) using SHA-256 for non-repudiation.
 */

export type AuditLogEntry = {
  id: string;
  timestamp: number;
  action: "VOID_ITEM" | "CUSTOM_DISCOUNT" | "MANUAL_DRAWER_OPEN" | "SECURITY_OVERRIDE";
  operatorId: string;
  managerId: string;
  details: string;
  prevHash: string;
  hash: string;
};

/**
 * Calculates SHA-256 hash for a log entry block.
 */
async function calculateBlockHash(
  timestamp: number,
  action: string,
  operatorId: string,
  managerId: string,
  details: string,
  prevHash: string,
): Promise<string> {
  const enc = new TextEncoder();
  const text = `${timestamp}:${action}:${operatorId}:${managerId}:${details}:${prevHash}`;
  const data = enc.encode(text);
  const hashBuffer = await window.crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Appends a new override block to the cryptographically secured log chain.
 */
export async function appendAuditLog(
  chain: AuditLogEntry[],
  action: AuditLogEntry["action"],
  operatorId: string,
  managerId: string,
  details: string,
): Promise<AuditLogEntry[]> {
  const timestamp = Date.now();
  const prevEntry = chain[chain.length - 1];
  const prevHash = prevEntry ? prevEntry.hash : "GENESIS-BLOCK-HASH-0000000000";

  const hash = await calculateBlockHash(
    timestamp,
    action,
    operatorId,
    managerId,
    details,
    prevHash,
  );

  const newEntry: AuditLogEntry = {
    id: "log-" + Math.random().toString(36).slice(2, 9),
    timestamp,
    action,
    operatorId,
    managerId,
    details,
    prevHash,
    hash,
  };

  return [...chain, newEntry];
}

/**
 * Iterates through the entire blockchain to verify sequence integrity.
 * Returns true if valid, false if tampering is detected (e.g. deletion, edits).
 */
export async function verifyAuditChain(chain: AuditLogEntry[]): Promise<boolean> {
  if (chain.length === 0) return true;

  for (let i = 0; i < chain.length; i++) {
    const entry = chain[i];
    const prevEntry = chain[i - 1];
    const expectedPrevHash = prevEntry ? prevEntry.hash : "GENESIS-BLOCK-HASH-0000000000";

    // 1. Verify prevHash matches actual hash of previous block
    if (entry.prevHash !== expectedPrevHash) {
      console.warn(`Chain broken at index ${i}: prevHash mismatch.`, entry);
      return false;
    }

    // 2. Re-calculate hash of the current block
    const calculatedHash = await calculateBlockHash(
      entry.timestamp,
      entry.action,
      entry.operatorId,
      entry.managerId,
      entry.details,
      entry.prevHash,
    );

    // 3. Verify block content was not edited
    if (entry.hash !== calculatedHash) {
      console.warn(`Tamper detected at index ${i}: hash verification failed.`, entry);
      return false;
    }
  }

  return true;
}
