export interface OtpSendResult {
  deliveredVia: 'email_api' | 'dev_console';
  devOtp?: string;
}

export async function sendPatientOtpEmail(email: string, otp: string): Promise<OtpSendResult> {
  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim() || 'Dr. Kanugula Sudheer <onboarding@resend.dev>';

  if (resendApiKey) {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [email],
        subject: `${otp} is your verification code — Dr. Kanugula Sudheer`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #E2ECE9; border-radius: 16px; background: #F8FAF9;">
            <p style="font-size: 12px; font-weight: bold; letter-spacing: 1px; color: #1C7770; text-transform: uppercase; margin: 0 0 8px;">Dr. Kanugula Sudheer • General Medicine</p>
            <h2 style="color: #123C3A; margin: 0 0 12px;">Your Verification Code</h2>
            <p style="color: #4A5E5B; font-size: 14px; line-height: 1.5;">Use the one-time code below to sign in or complete your registration:</p>
            <div style="margin: 20px 0; padding: 16px; background: #123C3A; color: #B9E4D8; font-size: 28px; font-weight: bold; letter-spacing: 6px; text-align: center; border-radius: 12px;">
              ${otp}
            </div>
            <p style="color: #71817E; font-size: 12px;">This code is valid for 10 minutes. Never share this code with anyone.</p>
          </div>
        `,
      }),
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      throw new Error(`Email delivery failed (${response.status}): ${errText}`);
    }

    return { deliveredVia: 'email_api' };
  }

  // Graceful development/demo mode when RESEND_API_KEY is not configured
  console.log(`[Patient OTP] ${email} => ${otp}`);
  return {
    deliveredVia: 'dev_console',
    devOtp: process.env.NODE_ENV === 'production' && process.env.ALLOW_DEV_OTP !== 'true' ? undefined : otp,
  };
}
