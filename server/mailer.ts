import nodemailer from 'nodemailer';

export interface OtpSendResult {
  deliveredVia: 'email_api' | 'dev_console';
  devOtp?: string;
}

function parseSender(rawFrom: string): { name: string; email: string } {
  const trimmed = rawFrom.trim();
  const match = trimmed.match(/^(.+?)\s*<([^>]+)>$/);
  if (match) {
    return {
      name: match[1].replace(/^["']|["']$/g, '').trim(),
      email: match[2].trim(),
    };
  }
  return {
    name: 'Plus Sixty',
    email: trimmed,
  };
}

function buildCodeEmailHtml(params: {
  eyebrow: string;
  heading: string;
  intro: string;
  code: string;
  footerNote: string;
}): string {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #E2ECE9; border-radius: 16px; background: #F8FAF9;">
      <p style="font-size: 12px; font-weight: bold; letter-spacing: 1px; color: #1C7770; text-transform: uppercase; margin: 0 0 8px;">${params.eyebrow}</p>
      <h2 style="color: #123C3A; margin: 0 0 12px;">${params.heading}</h2>
      <p style="color: #4A5E5B; font-size: 14px; line-height: 1.5;">${params.intro}</p>
      <div style="margin: 20px 0; padding: 16px; background: #123C3A; color: #B9E4D8; font-size: 28px; font-weight: bold; letter-spacing: 6px; text-align: center; border-radius: 12px;">
        ${params.code}
      </div>
      <p style="color: #71817E; font-size: 12px;">${params.footerNote}</p>
    </div>
  `;
}

async function sendViaSmtpWithFallback(params: {
  host: string;
  ports: number[];
  user: string;
  pass: string;
  from: string;
  to: string;
  subject: string;
  text: string;
  html: string;
}): Promise<void> {
  let lastErr: unknown = null;
  for (const port of params.ports) {
    try {
      const transporter = nodemailer.createTransport({
        host: params.host,
        port,
        secure: port === 465,
        connectionTimeout: 6000,
        greetingTimeout: 6000,
        socketTimeout: 8000,
        auth: {
          user: params.user,
          pass: params.pass,
        },
      });
      await transporter.sendMail({
        from: params.from,
        to: params.to,
        subject: params.subject,
        text: params.text,
        html: params.html,
      });
      return;
    } catch (err) {
      lastErr = err;
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`[Mailer] SMTP port ${port} failed:`, msg);
      // Auth/IP rejections (525/535) apply to every port, so fail fast instead of retrying alternate ports
      if (msg.includes('525') || msg.includes('535')) {
        break;
      }
    }
  }
  const reason = lastErr instanceof Error ? lastErr.message : 'SMTP connection failed';
  if (/525|Unauthorized IP/i.test(reason)) {
    throw new Error(
      'Brevo rejected this server IP (525 Unauthorized IP). Disable Authorized IPs restriction in Brevo → Security → Authorized IPs.'
    );
  }
  throw new Error(
    `SMTP email delivery failed (${reason}). If Render blocks SMTP ports, add BREVO_API_KEY (xkeysib-...) on Render for HTTPS delivery.`
  );
}

async function sendTransactionalEmail(params: {
  to: string;
  subject: string;
  html: string;
  text: string;
  devCode: string;
  logLabel: string;
}): Promise<OtpSendResult> {
  const brevoApiKeyRaw = process.env.BREVO_API_KEY?.trim() || '';
  const brevoSmtpKeyRaw = process.env.BREVO_SMTP_KEY?.trim() || '';
  const brevoSmtpUser = process.env.BREVO_SMTP_USER?.trim() || '';
  const brevoSmtpHost = process.env.BREVO_SMTP_HOST?.trim() || 'smtp-relay.brevo.com';
  const configuredSmtpPort = Number(process.env.BREVO_SMTP_PORT || 2525);

  const effectiveBrevoApiKey = brevoApiKeyRaw.startsWith('xkeysib-') ? brevoApiKeyRaw : '';
  const effectiveBrevoSmtpKey =
    brevoSmtpKeyRaw || (brevoApiKeyRaw.startsWith('xsmtpsib-') ? brevoApiKeyRaw : '');

  const defaultFrom = process.env.EMAIL_FROM?.trim() || 'Plus Sixty <plussixty9@gmail.com>';

  // 1. Prefer HTTPS API (Port 443 — never blocked on Render Free Tier)
  if (effectiveBrevoApiKey) {
    const sender = parseSender(defaultFrom);
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      signal: AbortSignal.timeout(10000),
      headers: {
        'api-key': effectiveBrevoApiKey,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        sender,
        to: [{ email: params.to }],
        subject: params.subject,
        htmlContent: params.html,
        textContent: params.text,
      }),
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      throw new Error(`Brevo API email delivery failed (${response.status}): ${errText}`);
    }

    return { deliveredVia: 'email_api' };
  }

  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  if (resendApiKey) {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      signal: AbortSignal.timeout(10000),
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: defaultFrom,
        to: [params.to],
        subject: params.subject,
        html: params.html,
        text: params.text,
      }),
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      throw new Error(`Email delivery failed (${response.status}): ${errText}`);
    }

    return { deliveredVia: 'email_api' };
  }

  // 2. Brevo SMTP fallback (tries port 2525 & configured port with fast 6s connectionTimeout)
  if (effectiveBrevoSmtpKey && brevoSmtpUser) {
    const candidatePorts = Array.from(
      new Set(
        [
          2525,
          Number.isFinite(configuredSmtpPort) && configuredSmtpPort > 0 ? configuredSmtpPort : 587,
        ].filter((p) => p > 0)
      )
    );
    await sendViaSmtpWithFallback({
      host: brevoSmtpHost,
      ports: candidatePorts,
      user: brevoSmtpUser,
      pass: effectiveBrevoSmtpKey,
      from: defaultFrom,
      to: params.to,
      subject: params.subject,
      text: params.text,
      html: params.html,
    });

    return { deliveredVia: 'email_api' };
  }

  // Graceful development/demo mode when no email provider is configured
  console.log(`[${params.logLabel}] ${params.to} => ${params.devCode}`);
  return {
    deliveredVia: 'dev_console',
    devOtp: process.env.NODE_ENV === 'production' && process.env.ALLOW_DEV_OTP !== 'true' ? undefined : params.devCode,
  };
}

export async function sendPatientOtpEmail(email: string, otp: string): Promise<OtpSendResult> {
  return sendTransactionalEmail({
    to: email,
    subject: `${otp} is your Plus Sixty verification code — Dr. Kanugula Sudheer`,
    html: buildCodeEmailHtml({
      eyebrow: 'Plus Sixty • Dr. Kanugula Sudheer (MD General Medicine)',
      heading: 'Your Verification Code',
      intro: 'Use the one-time code below to sign in or complete your registration:',
      code: otp,
      footerNote: 'This code is valid for 10 minutes. Never share this code with anyone.',
    }),
    text: `Plus Sixty — Dr. Kanugula Sudheer\n\nYour verification code is: ${otp}\n\nThis code is valid for 10 minutes. Never share this code with anyone.`,
    devCode: otp,
    logLabel: 'Patient OTP',
  });
}

export async function sendAdminPasswordResetEmail(email: string, otp: string): Promise<OtpSendResult> {
  return sendTransactionalEmail({
    to: email,
    subject: `${otp} — Plus Sixty Admin Password Reset Code`,
    html: buildCodeEmailHtml({
      eyebrow: 'Plus Sixty • Doctor Admin Security',
      heading: 'Admin Password Reset Code',
      intro: 'A password reset was requested for the Dr. Kanugula Sudheer Practice Console. Enter this code to set a new password:',
      code: otp,
      footerNote: 'This code expires in 10 minutes. If you did not request this reset, ignore this email and keep your existing password.',
    }),
    text: `Plus Sixty Admin Security\n\nYour password reset code is: ${otp}\n\nThis code expires in 10 minutes. If you did not request a reset, ignore this email.`,
    devCode: otp,
    logLabel: 'Admin Reset OTP',
  });
}
