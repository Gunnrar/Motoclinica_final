import dotenv from 'dotenv';
import path from 'path';

dotenv.config();
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

export default function handler(req: any, res: any) {
  const user = process.env.GMAIL_USER || process.env.SMTP_USER || 'ryujigallardo21@gmail.com';
  const pass = process.env.GMAIL_APP_PASSWORD || process.env.SMTP_PASS || 'mgrgyqlizrrpzmkd';
  const isConfigured = Boolean(user && pass && user.includes('@') && pass.trim().length >= 8);

  let maskedEmail: string | null = null;
  if (user && user.includes('@')) {
    const [name, domain] = user.split('@');
    maskedEmail = name.length > 2 
      ? `${name.slice(0, 2)}***@${domain}` 
      : `***@${domain}`;
  }

  return res.status(200).json({
    configured: isConfigured,
    senderEmail: maskedEmail,
    notice: isConfigured
      ? 'Gmail SMTP service is configured and ready.'
      : 'Set GMAIL_USER and GMAIL_APP_PASSWORD in environment to enable real email delivery.',
  });
}
