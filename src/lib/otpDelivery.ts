export interface OtpDeliveryResult {
  delivered: boolean;
  provider?: 'resend' | 'twilio' | 'msg91';
  error?: string;
}

export async function deliverOtp(params: {
  channel: 'email' | 'phone';
  to: string;
  code: string;
}): Promise<OtpDeliveryResult> {
  const { channel, to, code } = params;

  if (channel === 'email') {
    const resendKey = process.env.RESEND_API_KEY;
    const fromEmail = process.env.OTP_FROM_EMAIL || 'Government of Telangana Portal <noreply@telangana-portal.in>';

    if (!resendKey) {
      return {
        delivered: false,
        error: 'Email OTP provider is not configured. Set RESEND_API_KEY and OTP_FROM_EMAIL in .env.',
      };
    }

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [to],
        subject: 'Your Official Verification OTP — Government of Telangana Portal',
        html: `<div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:12px;">
          <p style="font-size:12px;font-weight:700;color:#0f172a;text-transform:uppercase;letter-spacing:0.05em;">Government of Telangana • Citizen Portal</p>
          <h2 style="font-size:18px;color:#0f172a;margin:8px 0;">One-Time Verification Code</h2>
          <p style="font-size:14px;color:#475569;">Use the 6-digit code below to sign in. This code expires in <strong>5 minutes</strong>. Do not share it with anyone.</p>
          <div style="font-size:28px;font-weight:800;letter-spacing:8px;color:#0f172a;background:#f8fafc;padding:16px;text-align:center;border-radius:8px;border:1px solid #cbd5e1;margin:16px 0;">${code}</div>
          <p style="font-size:11px;color:#64748b;">If you did not request this code, please ignore this email.</p>
        </div>`,
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      return { delivered: false, error: `Email OTP delivery failed (${res.status}): ${errText}` };
    }

    return { delivered: true, provider: 'resend' };
  }

  // SMS OTP via Twilio or MSG91
  const twilioSid = process.env.TWILIO_ACCOUNT_SID;
  const twilioToken = process.env.TWILIO_AUTH_TOKEN;
  const twilioFrom = process.env.TWILIO_FROM_NUMBER;

  if (twilioSid && twilioToken && twilioFrom) {
    const authHeader = Buffer.from(`${twilioSid}:${twilioToken}`).toString('base64');
    const form = new URLSearchParams({
      To: to,
      From: twilioFrom,
      Body: `Your Government of Telangana Portal verification OTP is ${code}. Valid for 5 minutes. Do not share this code.`,
    });

    const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${twilioSid}/Messages.json`, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authHeader}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: form.toString(),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      return { delivered: false, error: `SMS OTP delivery failed (${res.status}): ${errText}` };
    }

    return { delivered: true, provider: 'twilio' };
  }

  const msg91Key = process.env.MSG91_AUTH_KEY;
  const msg91TemplateId = process.env.MSG91_TEMPLATE_ID;

  if (msg91Key && msg91TemplateId) {
    const mobileNo = to.replace(/\D/g, '');
    const res = await fetch('https://control.msg91.com/api/v5/otp', {
      method: 'POST',
      headers: {
        authkey: msg91Key,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        template_id: msg91TemplateId,
        mobile: mobileNo,
        otp: code,
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      return { delivered: false, error: `MSG91 SMS delivery failed (${res.status}): ${errText}` };
    }

    return { delivered: true, provider: 'msg91' };
  }

  return {
    delivered: false,
    error:
      'SMS OTP provider is not configured. Set TWILIO_ACCOUNT_SID/TWILIO_AUTH_TOKEN/TWILIO_FROM_NUMBER or MSG91_AUTH_KEY/MSG91_TEMPLATE_ID in .env.',
  };
}
