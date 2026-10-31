import { verifyCode } from './_store.js';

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

    const { email, code, token } = body || {};

    if (!email || !code) {
      return res.status(400).json({ success: false, error: 'Email and 6-digit verification code are required' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanCode = code.trim().replace(/[\s-]+/g, '');

    const result = verifyCode(cleanEmail, cleanCode, token);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        error: result.error || 'Verification failed. Please request a fresh code.',
      });
    }

    return res.status(200).json({
      success: true,
      verified: true,
      email: cleanEmail,
      message: 'Email ownership successfully verified by MotoClinica.',
    });
  } catch {
    return res.status(500).json({ error: 'Server error verifying code' });
  }
}
