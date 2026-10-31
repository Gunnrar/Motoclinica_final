import fs from 'fs';
import path from 'path';
import os from 'os';
import crypto from 'crypto';

export interface VerificationRecord {
  code: string;
  email: string;
  expiresAt: number;
  attempts: number;
  createdAt: number;
  token?: string;
}

declare global {
  var __motoclinicaFallbackOtpStore: Map<string, VerificationRecord> | undefined;
  var __motoclinicaEphemeralOtpSecret: string | undefined;
}
if (!global.__motoclinicaFallbackOtpStore) {
  global.__motoclinicaFallbackOtpStore = new Map();
}
const memoryStore = global.__motoclinicaFallbackOtpStore;

function getOtpFilePaths(): string[] {
  const paths: string[] = [];
  try {
    paths.push(path.resolve(process.cwd(), '.auth_codes.json'));
  } catch {}
  try {
    paths.push(path.resolve(os.tmpdir(), '.motoclinica_auth_codes.json'));
  } catch {}
  return paths;
}

/**
 * Resolves the cryptographic secret used to sign and verify HMAC tokens.
 * Strictly requires AUTH_SECRET in production/serverless environments.
 */
function getOtpSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (secret && secret.trim().length > 0) {
    return secret.trim();
  }

  // Refuse to sign or verify tokens with insecure defaults in production
  if (process.env.NODE_ENV === 'production' || process.env.VERCEL) {
    throw new Error('AUTH_SECRET environment variable is required for secure OTP token operations.');
  }

  // In local development only, use an ephemeral random secret per process and log a warning
  if (!global.__motoclinicaEphemeralOtpSecret) {
    global.__motoclinicaEphemeralOtpSecret = crypto.randomBytes(32).toString('hex');
    console.warn(
      '[SECURITY WARNING] AUTH_SECRET environment variable is not defined. Using an ephemeral in-memory secret for local development. Set AUTH_SECRET in your .env file.'
    );
  }
  return global.__motoclinicaEphemeralOtpSecret;
}

/**
 * Generate a cryptographically signed HMAC token encapsulating email, code, and expiry.
 * This makes verification 100% stateless and resilient in serverless environments (e.g. Vercel).
 */
export function generateVerificationToken(email: string, code: string, expiresAt: number): string {
  const cleanEmail = email.trim().toLowerCase();
  const cleanCode = code.trim().replace(/[\s-]+/g, '');
  const payload = `${cleanEmail}|${cleanCode}|${expiresAt}`;
  const secret = getOtpSecret();
  const hmac = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  const tokenData = {
    email: cleanEmail,
    expiresAt,
    hmac,
  };
  return Buffer.from(JSON.stringify(tokenData)).toString('base64');
}

/**
 * Verifies the user-submitted code against the stateless HMAC token.
 */
export function verifyTokenCode(
  email: string,
  code: string,
  token: string
): { success: boolean; error?: string } {
  try {
    const cleanEmail = email.trim().toLowerCase();
    const cleanCode = code.trim().replace(/[\s-]+/g, '');
    const decodedStr = Buffer.from(token, 'base64').toString('utf-8');
    const tokenData = JSON.parse(decodedStr);

    if (!tokenData || !tokenData.email || !tokenData.expiresAt || !tokenData.hmac) {
      return { success: false, error: 'Malformed verification token. Please click Resend Code to get a fresh code.' };
    }

    if (tokenData.email.toLowerCase().trim() !== cleanEmail) {
      return { success: false, error: 'Verification email mismatch. Please ensure you are verifying the correct email.' };
    }

    if (Date.now() > tokenData.expiresAt) {
      return {
        success: false,
        error: 'This verification code has expired (10-minute limit). Please click Resend Code to receive a fresh code.',
      };
    }

    const secret = getOtpSecret();
    const payload = `${cleanEmail}|${cleanCode}|${tokenData.expiresAt}`;
    const expectedHmac = crypto.createHmac('sha256', secret).update(payload).digest('hex');

    const hmacBuf = Buffer.from(tokenData.hmac, 'hex');
    const expectedBuf = Buffer.from(expectedHmac, 'hex');

    if (hmacBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(hmacBuf, expectedBuf)) {
      return {
        success: false,
        error: 'Incorrect 6-digit verification code. Please check the latest code sent to your Gmail.',
      };
    }

    return { success: true };
  } catch {
    return { success: false, error: 'Invalid or expired verification session. Please request a new code.' };
  }
}

export function loadVerificationStore(): Map<string, VerificationRecord> {
  const map = new Map<string, VerificationRecord>();
  const now = Date.now();

  for (const [k, v] of memoryStore.entries()) {
    if (v.expiresAt > now) {
      map.set(k.toLowerCase().trim(), v);
    }
  }

  const filePaths = getOtpFilePaths();
  for (const filePath of filePaths) {
    try {
      if (fs.existsSync(filePath)) {
        const raw = fs.readFileSync(filePath, 'utf-8');
        const data = JSON.parse(raw);
        for (const [k, v] of Object.entries(data)) {
          const rec = v as VerificationRecord;
          if (rec.expiresAt > now) {
            const cleanKey = k.toLowerCase().trim();
            map.set(cleanKey, rec);
            memoryStore.set(cleanKey, rec);
          }
        }
      }
    } catch {
      // Continue to next path or memory fallback
    }
  }

  return map;
}

export function saveVerificationCode(email: string, code: string): VerificationRecord & { token: string } {
  const cleanEmail = email.trim().toLowerCase();
  const cleanCode = code.trim().replace(/[\s-]+/g, '');
  const expiresAt = Date.now() + 10 * 60 * 1000;
  const token = generateVerificationToken(cleanEmail, cleanCode, expiresAt);

  const record: VerificationRecord = {
    code: cleanCode,
    email: cleanEmail,
    expiresAt,
    attempts: 0,
    createdAt: Date.now(),
    token,
  };

  memoryStore.set(cleanEmail, record);

  const filePaths = getOtpFilePaths();
  for (const filePath of filePaths) {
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
      fs.writeFileSync(filePath, JSON.stringify(obj, null, 2), 'utf-8');
    } catch {
      // Memory fallback if filesystem is read-only
    }
  }

  console.log(`[Auth Store] OTP code saved for email: ${cleanEmail}. Token generated successfully.`);
  return { ...record, token };
}

export function verifyCode(
  email: string,
  code: string,
  token?: string
): { success: boolean; error?: string } {
  const cleanEmail = email.trim().toLowerCase();
  const cleanCode = code.trim().replace(/[\s-]+/g, '');

  console.log(`[Auth Store] verifyCode called for email: "${cleanEmail}", code: "${cleanCode}", hasToken: ${Boolean(token)}`);

  // 1. First verify stateless HMAC token if supplied (essential for Vercel/Serverless deployment)
  if (token && typeof token === 'string' && token.length > 20) {
    const tokenResult = verifyTokenCode(cleanEmail, cleanCode, token);
    if (tokenResult.success) {
      console.log(`[Auth Store] Token verification succeeded for ${cleanEmail}`);
      deleteVerificationCode(cleanEmail);
      return { success: true };
    }
    // If the token check failed due to wrong code, expired, or mismatch, report that error directly
    if (tokenResult.error?.includes('Incorrect') || tokenResult.error?.includes('expired') || tokenResult.error?.includes('mismatch')) {
      console.warn(`[Auth Store] Token verification rejected: ${tokenResult.error}`);
      return tokenResult;
    }
  }

  // 2. Fallback to store (memory + disk)
  const store = loadVerificationStore();
  let record = store.get(cleanEmail);

  if (!record) {
    for (const [k, v] of store.entries()) {
      if (k.toLowerCase().trim() === cleanEmail) {
        record = v;
        break;
      }
    }
  }

  if (!record) {
    console.warn(`[Auth Store] No active verification code in store for ${cleanEmail}. Available keys: [${Array.from(store.keys()).join(', ')}]`);
    return {
      success: false,
      error: 'No active verification code found for this email. Please click Resend Code to receive a fresh 6-digit code.',
    };
  }

  if (Date.now() > record.expiresAt) {
    deleteVerificationCode(cleanEmail);
    return {
      success: false,
      error: 'This verification code has expired (10-minute limit). Please click Resend Code to receive a fresh code.',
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
  console.log(`[Auth Store] Verification code confirmed for ${cleanEmail}`);
  return { success: true };
}

export function saveVerificationRecord(record: VerificationRecord) {
  memoryStore.set(record.email, record);
  const filePaths = getOtpFilePaths();
  for (const filePath of filePaths) {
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
      fs.writeFileSync(filePath, JSON.stringify(obj, null, 2), 'utf-8');
    } catch {
      // Ignored
    }
  }
}

export function deleteVerificationCode(email: string) {
  const cleanEmail = email.trim().toLowerCase();
  memoryStore.delete(cleanEmail);
  const filePaths = getOtpFilePaths();
  for (const filePath of filePaths) {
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
      fs.writeFileSync(filePath, JSON.stringify(obj, null, 2), 'utf-8');
    } catch {
      // Ignored
    }
  }
}
