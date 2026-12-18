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
    name: 'Plus Sixty — Dr. Kanugula Sudheer',
    email: trimmed,
  };
}

function buildOtpEmailHtml(otp: string): string {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #E2ECE9; border-radius: 16px; background: #F8FAF9;">
      <p style="font-size: 12px; font-weight: bold; letter-spacing: 1px; color: #1C7770; text-transform: uppercase; margin: 0 0 8px;">Plus Sixty • Dr. Kanugula Sudheer (MD General Medicine)</p>
      <h2 style="color: #123C3A; margin: 0 0 12px;">Your Verification Code</h2>
      <p style="color: #4A5E5B; font-size: 14px; line-height: 1.5;">Use the one-time code below to sign in or complete your registration:</p>
      <div style="margin: 20px 0; padding: 16px; background: #123C3A; color: #B9E4D8; font-size: 28px; font-weight: bold; letter-spacing: 6px; text-align: center; border-radius: 12px;">
        ${otp}
      </div>
      <p style="color: #71817E; font-size: 12px;">This code is valid for 10 minutes. Never share this code with anyone.</p>
    </div>
  `;
}

function buildOtpEmailText(otp: string): string {
  return `Plus Sixty — Dr. Kanugula Sudheer\n\nYour verification code is: ${otp}\n\nThis code is valid for 10 minutes. Never share this code with anyone.`;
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
      console.warn(`[Mailer] SMTP port ${port} failed:`, err instanceof Error ? err.message : err);
    }
  }
  const reason = lastErr instanceof Error ? lastErr.message : 'SMTP connection failed';
  throw new Error(
    `SMTP email delivery failed (${reason}). If Render blocks SMTP ports, add BREVO_API_KEY (xkeysib-...) on Render for HTTPS delivery.`
  );
}

export async function sendPatientOtpEmail(email: string, otp: string): Promise<OtpSendResult> {
  const brevoApiKeyRaw = process.env.BREVO_API_KEY?.trim() || '';
  const brevoSmtpKeyRaw = process.env.BREVO_SMTP_KEY?.trim() || '';
  const brevoSmtpUser = process.env.BREVO_SMTP_USER?.trim() || '';
  const brevoSmtpHost = process.env.BREVO_SMTP_HOST?.trim() || 'smtp-relay.brevo.com';
  const configuredSmtpPort = Number(process.env.BREVO_SMTP_PORT || 2525);

  const effectiveBrevoApiKey = brevoApiKeyRaw.startsWith('xkeysib-') ? brevoApiKeyRaw : '';
  const effectiveBrevoSmtpKey =
    brevoSmtpKeyRaw || (brevoApiKeyRaw.startsWith('xsmtpsib-') ? brevoApiKeyRaw : '');

  const subject = `${otp} is your Plus Sixty verification code — Dr. Kanugula Sudheer`;
  const html = buildOtpEmailHtml(otp);
  const text = buildOtpEmailText(otp);

  // 1. Prefer HTTPS API (Port 443 — never blocked on Render Free Tier)
  if (effectiveBrevoApiKey) {
    const rawFrom =
      process.env.EMAIL_FROM?.trim() ||
      (brevoSmtpUser
        ? `Plus Sixty — Dr. Kanugula Sudheer <${brevoSmtpUser}>`
        : 'Plus Sixty — Dr. Kanugula Sudheer <noreply@plussixty.in>');
    const sender = parseSender(rawFrom);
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
        to: [{ email }],
        subject,
        htmlContent: html,
        textContent: text,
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
    const from = process.env.EMAIL_FROM?.trim() || 'Plus Sixty — Dr. Kanugula Sudheer <onboarding@resend.dev>';
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      signal: AbortSignal.timeout(10000),
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [email],
        subject,
        html,
        text,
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
    const rawFrom = process.env.EMAIL_FROM?.trim() || `Plus Sixty — Dr. Kanugula Sudheer <${brevoSmtpUser}>`;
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
      from: rawFrom,
      to: email,
      subject,
      text,
      html,
    });

    return { deliveredVia: 'email_api' };
  }

  // Graceful development/demo mode when no email provider is configured
  console.log(`[Patient OTP] ${email} => ${otp}`);
  return {
    deliveredVia: 'dev_console',
    devOtp: process.env.NODE_ENV === 'production' && process.env.ALLOW_DEV_OTP !== 'true' ? undefined : otp,
  };
}
