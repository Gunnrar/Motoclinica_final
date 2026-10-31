declare global {
  var __motoclinicaVerificationStore: Map<string, {
    code: string;
    email: string;
    expiresAt: number;
    attempts: number;
    createdAt: number;
  }> | undefined;
}

if (!global.__motoclinicaVerificationStore) {
  global.__motoclinicaVerificationStore = new Map();
}
const verificationStore = global.__motoclinicaVerificationStore;

export default function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    let body = req.body;
    if (typeof body === 'string') {
      try {
        body = JSON.parse(body);
      } catch {
        return res.status(400).json({ error: 'Invalid JSON payload' });
      }
    }

    const { email, code } = body || {};

    if (!email || !code) {
      return res.status(400).json({ success: false, error: 'Email and 6-digit verification code are required' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanCode = code.trim().replace(/\s+/g, '');

    const record = verificationStore.get(cleanEmail);

    if (!record) {
      return res.status(400).json({
        success: false,
        error: 'No active verification code found for this email. Please request a new code.',
      });
    }

    if (Date.now() > record.expiresAt) {
      verificationStore.delete(cleanEmail);
      return res.status(400).json({
        success: false,
        error: 'Verification code has expired. Please request a new code.',
      });
    }

    record.attempts += 1;

    if (record.attempts > 5) {
      verificationStore.delete(cleanEmail);
      return res.status(429).json({
        success: false,
        error: 'Too many incorrect attempts. Please request a new verification code.',
      });
    }

    if (record.code !== cleanCode) {
      return res.status(400).json({
        success: false,
        error: `Invalid verification code. ${5 - record.attempts} attempts remaining.`,
      });
    }

    verificationStore.delete(cleanEmail);

    return res.status(200).json({
      success: true,
      verified: true,
      email: cleanEmail,
      message: 'Email ownership successfully verified by MotoClinica.',
    });
  } catch (err: unknown) {
    return res.status(500).json({ error: 'Server error verifying code' });
  }
}
