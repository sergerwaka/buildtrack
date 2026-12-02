import nodemailer, { type Transporter, type SendMailOptions } from 'nodemailer';
import { env } from '../config/env';

let transporter: Transporter | null = null;

function getTransporter(): Transporter | null {
  if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASS) {
    return null;
  }
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE === 'true',
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
    });
  }
  return transporter;
}

export interface MailOptions {
  to: string;
  subject: string;
  text?: string;
  html?: string;
}

export async function sendMail(options: MailOptions): Promise<void> {
  const transport = getTransporter();
  if (!transport) {
    // No SMTP configured — log instead of failing so dev still works.
    console.warn('[email] SMTP not configured. Would send:', {
      to: options.to,
      subject: options.subject,
      preview: options.text?.slice(0, 80),
    });
    return;
  }
  await transport.sendMail({
    from: env.SMTP_FROM || `"BuildTrack" <${env.SMTP_USER}>`,
    ...options,
  } as SendMailOptions);
}

export function buildResetPasswordUrl(token: string): string {
  const base = env.APP_URL.replace(/\/$/, '');
  return `${base}/reset-password?token=${encodeURIComponent(token)}`;
}
