import nodemailer from 'nodemailer';
import { prisma } from './prisma';

interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
  template: string;
  userId?: string;
  websiteId?: string;
}

function createTransporter() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASSWORD;

  if (!host || !user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}

export async function sendEmail(opts: SendEmailOptions) {
  const log = await prisma.emailLog.create({
    data: {
      userId: opts.userId,
      websiteId: opts.websiteId,
      toEmail: opts.to,
      subject: opts.subject,
      template: opts.template,
      status: 'QUEUED',
    },
  });

  const transporter = createTransporter();
  if (!transporter) {
    // In local dev without SMTP configured, log and mark as SENT (simulated)
    console.log(`[Email Simulated] To: ${opts.to} | Subject: ${opts.subject}`);
    await prisma.emailLog.update({
      where: { id: log.id },
      data: {
        status: 'SENT',
        providerMessageId: `dev-${log.id}`,
        sentAt: new Date(),
      },
    });
    return { ok: true, logId: log.id, simulated: true };
  }

  try {
    const info = await transporter.sendMail({
      from: process.env.SMTP_FROM_EMAIL || 'noreply@birthdayshowcase.com',
      to: opts.to,
      subject: opts.subject,
      html: opts.html,
    });

    await prisma.emailLog.update({
      where: { id: log.id },
      data: {
        status: 'SENT',
        providerMessageId: info.messageId,
        sentAt: new Date(),
      },
    });
    return { ok: true, logId: log.id };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown SMTP error';
    await prisma.emailLog.update({
      where: { id: log.id },
      data: {
        status: 'FAILED',
        errorMessage: message,
      },
    });
    return { ok: false, logId: log.id, error: message };
  }
}

export async function sendPurchaseWelcomeEmail(params: {
  userId: string;
  toEmail: string;
  customerName: string;
  themeName: string;
  orderId: string;
  activationToken?: string;
  tempPassword?: string;
  liveUrl?: string;
}) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const loginUrl = `${appUrl}/admin/login`;
  const credentialsBlock = params.tempPassword
    ? `<div style="background:#eef2ff;padding:16px;border-radius:8px;margin:16px 0;">
         <p style="margin:4px 0;"><strong>Login URL:</strong> <a href="${loginUrl}">${loginUrl}</a></p>
         <p style="margin:4px 0;"><strong>Email:</strong> ${params.toEmail}</p>
         <p style="margin:4px 0;"><strong>Temporary Password:</strong> <code>${params.tempPassword}</code></p>
       </div>
       <p>You will be prompted to change your temporary password on your first login.</p>`
    : params.activationToken
    ? `<p>Set up your password using the secure link below:</p>
       <p><a href="${appUrl}/admin/activate?token=${params.activationToken}" style="display:inline-block;padding:12px 24px;background:#6C5CE7;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600;">Activate Your Account</a></p>`
    : `<p>Your new theme has been added to your existing account. Log in to manage it:</p>
       <p><a href="${loginUrl}" style="display:inline-block;padding:12px 24px;background:#6C5CE7;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600;">Go to Admin Dashboard</a></p>`;

  const html = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;background:#f9fafb;border-radius:12px;">
      <h1 style="color:#111827;font-size:22px;">Your Birthday Website Is Ready to Customize!</h1>
      <p>Hi ${params.customerName},</p>
      <p>Thank you for purchasing the <strong>${params.themeName}</strong>!</p>
      <div style="background:#ffffff;padding:16px;border-radius:8px;border:1px solid #e5e7eb;margin:16px 0;">
        <p style="margin:4px 0;"><strong>Order ID:</strong> ${params.orderId}</p>
        <p style="margin:4px 0;"><strong>Theme:</strong> ${params.themeName}</p>
        <p style="margin:4px 0;"><strong>Dashboard URL:</strong> <a href="${loginUrl}">${loginUrl}</a></p>
        ${params.liveUrl ? `<p style="margin:4px 0;"><strong>Live Website URL:</strong> <a href="${params.liveUrl}">${params.liveUrl}</a></p>` : ''}
      </div>
      ${credentialsBlock}
      <h3 style="color:#111827;font-size:16px;margin-top:24px;">Getting Started Guide</h3>
      <ol style="color:#4b5563;line-height:1.6;">
        <li>Open your Admin Dashboard and select <strong>${params.themeName}</strong>.</li>
        <li>Customize the birthday star's name, date, venue, photos, and music.</li>
        <li>Preview your changes in draft mode, then click <strong>Publish</strong> to get your unique public URL.</li>
      </ol>
    </div>
  `;

  return sendEmail({
    to: params.toEmail,
    subject: 'Your Birthday Website Is Ready to Customize!',
    html,
    template: 'purchase_welcome',
    userId: params.userId,
  });
}
