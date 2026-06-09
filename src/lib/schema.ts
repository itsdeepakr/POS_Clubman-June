// Database interfaces and collection schemas for Raktix ClubMan & POS
import type { Facility, Booking, ClubMember, ClubOwner } from "./club-data";
import type { MenuItem, Order, InventoryItem, Customer } from "./raktix-data";

/**
 * DPDP Act 2026 Consent Log Entry Schema
 * Collection: tenants/{tenantId}/consent_logs/{logId}
 */
export interface DpdpConsentLog {
  id: string;
  memberId: string;
  timestamp: number;
  consents: {
    basic: boolean; // Facility access + KYC
    biometric: boolean; // Local fingerprint Keystore
    guest: boolean; // Share guest ledger with WhatsApp API
    marketing: boolean; // Promotional offers
    under18: boolean; // Parental gate
  };
  action: "Granted (Consent)" | "Withdrawn (Opt-out)" | "Seeded";
  ipAddress?: string;
  userAgent?: string;
  signatureBase64?: string; // Digital consent signature
}

/**
 * Grievance Ticket Schema (DPDP Rule 13 / Grievance Redressal SLA)
 * Collection: tenants/{tenantId}/grievances/{ticketId}
 */
export interface GrievanceTicket {
  id: string;
  memberId: string;
  memberName: string;
  issue: string;
  createdAt: number;
  updatedAt: number;
  status: "Open" | "Processing" | "Resolved (Deleted)" | "Escalated";
  slaDeadline: number; // 7-day Indian compliance SLA
  resolutionNotes?: string;
}

/**
 * IoT turnstile smart check-in history
 * Collection: tenants/{tenantId}/iot_access_logs/{logId}
 */
export interface IotAccessLog {
  id: string;
  memberId: string;
  memberName: string;
  passType: "RFID" | "SmartQR" | "Biometric" | "GuestPass";
  deviceId: string; // e.g. TURNSTILE-GATE-01
  timestamp: number;
  status: "granted" | "denied";
  errorMessage?: string;
}

/**
 * UPI AutoPay 2.0 Mandate and Ledger Settlement Records
 * Collection: tenants/{tenantId}/financials/{invoiceId}
 */
export interface UPIAutoPayMandate {
  id: string;
  memberId: string;
  mandateRef: string; // NPCI unique mandate reference (UAM)
  ceilingAmount: number; // Max ceiling limit (e.g. ₹25,000)
  status: "active" | "inactive" | "triggered" | "revoked";
  billingFrequency: "monthly" | "weekly" | "ondemand";
  createdAt: number;
  updatedAt: number;
}

export interface AccountingLedgerEntry {
  id: string;
  memberId: string;
  amount: number;
  sacCode: string; // HSN/SAC code (e.g. 999723)
  gstRate: number; // e.g. 0.18 for 18% GST
  gstAmount: number;
  baseAmount: number;
  description: string;
  paymentMethod: "UPI" | "Cash" | "Card" | "Charge to Ledger";
  status: "settled" | "pending";
  timestamp: number;
  tallySyncStatus: "synced" | "pending" | "failed";
  tallySyncError?: string;
}
