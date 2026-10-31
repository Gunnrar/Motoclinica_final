import fs from 'fs';
import path from 'path';

export interface VerificationRecord {
  code: string;
  email: string;
  expiresAt: number;
  attempts: number;
  createdAt: number;
}

declare global {
  var __motoclinicaFallbackOtpStore: Map<string, VerificationRecord> | undefined;
}
if (!global.__motoclinicaFallbackOtpStore) {
  global.__motoclinicaFallbackOtpStore = new Map();
}
const memoryStore = global.__motoclinicaFallbackOtpStore;

const OTP_FILE = path.resolve(process.cwd(), '.auth_codes.json');

export function loadVerificationStore(): Map<string, VerificationRecord> {
  const map = new Map<string, VerificationRecord>();
  const now = Date.now();

  for (const [k, v] of memoryStore.entries()) {
    if (v.expiresAt > now) {
      map.set(k, v);
    }
  }

  try {
    if (fs.existsSync(OTP_FILE)) {
      const raw = fs.readFileSync(OTP_FILE, 'utf-8');
      const data = JSON.parse(raw);
      for (const [k, v] of Object.entries(data)) {
        const rec = v as VerificationRecord;
        if (rec.expiresAt > now) {
          map.set(k.toLowerCase().trim(), rec);
          memoryStore.set(k.toLowerCase().trim(), rec);
        }
      }
    }
  } catch {
    // Memory store fallback
  }

  return map;
}

export function saveVerificationCode(email: string, code: string): VerificationRecord {
  const cleanEmail = email.trim().toLowerCase();
  const record: VerificationRecord = {
    code: code.trim(),
    email: cleanEmail,
    expiresAt: Date.now() + 10 * 60 * 1000,
    attempts: 0,
    createdAt: Date.now(),
  };

  memoryStore.set(cleanEmail, record);

  try {
    const store = loadVerificationStore();
    store.set(cleanEmail, record);
    const obj: Record<string, VerificationRecord> = {};
    const now = Date.now();
    for (const [k, v] of store.entries()) {
      if (v.expiresAt > now) {
        obj[k] = v;
      }
    }
    fs.writeFileSync(OTP_FILE, JSON.stringify(obj, null, 2), 'utf-8');
  } catch {
    // Memory fallback
  }

  return record;
}

export function verifyCode(email: string, code: string): { success: boolean; error?: string } {
  const cleanEmail = email.trim().toLowerCase();
  const cleanCode = code.trim().replace(/\s+/g, '');
  const store = loadVerificationStore();
  const record = store.get(cleanEmail);

  if (!record) {
    return {
      success: false,
      error: 'No active verification code found for this email. Please click Resend Code to receive a fresh 6-digit code.',
    };
  }

  if (Date.now() > record.expiresAt) {
    deleteVerificationCode(cleanEmail);
    return {
      success: false,
      error: 'This verification code has expired (10-minute limit). Please request a fresh code.',
    };
  }

  record.attempts = (record.attempts || 0) + 1;

  if (record.attempts > 5) {
    deleteVerificationCode(cleanEmail);
    return {
      success: false,
      error: 'Too many incorrect attempts. Please request a new verification code.',
    };
  }

  if (record.code !== cleanCode) {
    saveVerificationRecord(record);
    return {
      success: false,
      error: `Invalid verification code. ${5 - record.attempts} attempts remaining.`,
    };
  }

  deleteVerificationCode(cleanEmail);
  return { success: true };
}

export function saveVerificationRecord(record: VerificationRecord) {
  memoryStore.set(record.email, record);
  try {
    const store = loadVerificationStore();
    store.set(record.email, record);
    const obj: Record<string, VerificationRecord> = {};
    const now = Date.now();
    for (const [k, v] of store.entries()) {
      if (v.expiresAt > now) {
        obj[k] = v;
      }
    }
    fs.writeFileSync(OTP_FILE, JSON.stringify(obj, null, 2), 'utf-8');
  } catch {
    // Ignored
  }
}

export function deleteVerificationCode(email: string) {
  const cleanEmail = email.trim().toLowerCase();
  memoryStore.delete(cleanEmail);
  try {
    const store = loadVerificationStore();
    store.delete(cleanEmail);
    const obj: Record<string, VerificationRecord> = {};
    const now = Date.now();
    for (const [k, v] of store.entries()) {
      if (v.expiresAt > now) {
        obj[k] = v;
      }
    }
    fs.writeFileSync(OTP_FILE, JSON.stringify(obj, null, 2), 'utf-8');
  } catch {
    // Ignored
  }
}
