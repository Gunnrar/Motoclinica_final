import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config();
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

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

function getEmailTransporter() {
  const user = process.env.GMAIL_USER || process.env.SMTP_USER || 'ryujigallardo21@gmail.com';
  const pass = process.env.GMAIL_APP_PASSWORD || process.env.SMTP_PASS || 'mgrgyqlizrrpzmkd';

  if (!user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: user.trim(),
      pass: pass.replace(/\s+/g, ''),
    },
  });
}

export default async function handler(req: any, res: any) {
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

    const { email, name } = body || {};

    if (!email || typeof email !== 'string') {
      return res.status(400).json({ error: 'Valid email address is required' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      return res.status(400).json({ error: 'Please enter a valid email format (e.g. yourname@gmail.com)' });
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();

    verificationStore.set(cleanEmail, {
      code,
      email: cleanEmail,
      expiresAt: Date.now() + 10 * 60 * 1000,
      attempts: 0,
      createdAt: Date.now(),
    });

    const transporter = getEmailTransporter();

    if (transporter) {
      const senderAddress = process.env.GMAIL_USER || process.env.SMTP_USER || 'ryujigallardo21@gmail.com';
      try {
        await transporter.sendMail({
          from: `"MotoClinica Philippines" <${senderAddress}>`,
          to: cleanEmail,
          subject: `${code} is your MotoClinica verification code`,
          text: `Hello ${name || 'Rider'},\n\nYour MotoClinica verification code is: ${code}\n\nThis 6-digit code will expire in 10 minutes.\nIf you did not request this verification code, please ignore this email.\n\nRide safe,\nMotoClinica PH Team`,
          html: `
            <!DOCTYPE html>
            <html>
            <head><meta charset="utf-8"></head>
            <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 24px;">
              <div style="max-width: 520px; margin: 0 auto; background: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);">
                <div style="background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); padding: 28px 24px; text-align: center;">
                  <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: 800;">MotoClinica <span style="font-size: 11px; font-weight: 700; color: #d97706; background: #fef3c7; padding: 2px 8px; border-radius: 4px; vertical-align: middle; margin-left: 6px;">PH</span></h1>
                  <p style="color: #94a3b8; font-size: 12px; margin: 6px 0 0 0;">Precision Workshop Platform for Philippine Scooter Riders</p>
                </div>
                <div style="padding: 32px 28px;">
                  <p style="font-size: 15px; color: #334155; margin: 0 0 16px 0;">Hello <strong>${name || 'Rider'}</strong>,</p>
                  <p style="font-size: 14px; color: #64748b; line-height: 1.6; margin: 0 0 24px 0;">
                    You are verifying your Gmail address (<strong>${cleanEmail}</strong>) on MotoClinica. Please use the 6-digit code below to complete your registration:
                  </p>
                  <div style="background: #f1f5f9; border: 2px dashed #cbd5e1; border-radius: 12px; padding: 20px; text-align: center; margin-bottom: 24px;">
                    <div style="font-size: 12px; font-weight: 700; color: #475569; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px;">Your Verification Code</div>
                    <div style="font-size: 38px; font-weight: 900; letter-spacing: 8px; color: #2563eb; font-family: monospace;">${code}</div>
                    <div style="font-size: 12px; color: #94a3b8; margin-top: 8px;">Valid for 10 minutes &bull; Do not share with anyone</div>
                  </div>
                  <p style="font-size: 13px; color: #64748b; line-height: 1.5; margin: 0 0 8px 0;">
                    Once verified, you will unlock the <strong>Google Verified Rider Badge</strong> on your profile and full access to our Workshop Simulator and PMS Service Tracker.
                  </p>
                </div>
                <div style="background: #f8fafc; border-top: 1px solid #f1f5f9; padding: 16px 24px; text-align: center;">
                  <p style="font-size: 11px; color: #94a3b8; margin: 0;">If you did not request this email, please ignore it.</p>
                </div>
              </div>
            </body>
            </html>
          `,
        });

        return res.status(200).json({
          success: true,
          sentToEmail: true,
          message: `Verification code successfully dispatched to ${cleanEmail}. Please check your Gmail inbox (and Spam folder).`,
        });
      } catch (mailErr: unknown) {
        const errMsg = mailErr instanceof Error ? mailErr.message : 'SMTP delivery failed';
        return res.status(500).json({
          success: false,
          error: `Gmail delivery error: ${errMsg}. Please check your GMAIL_APP_PASSWORD in .env.`,
          devCode: code,
        });
      }
    } else {
      return res.status(200).json({
        success: true,
        sentToEmail: false,
        devCode: code,
        message: 'Gmail SMTP credentials are not yet set in .env.',
      });
    }
  } catch (err: unknown) {
    return res.status(500).json({ error: 'Server error processing verification request' });
  }
}
