import 'server-only';

type SendEmailInput = {
  to: { email: string; name?: string | null }[];
  subject: string;
  htmlContent: string;
  textContent?: string;
};

type SendEmailResult =
  | { ok: true; id?: string }
  | { ok: false; error: string; configured: boolean };

function getConfig() {
  const apiKey = process.env.BREVO_API_KEY?.trim();
  const senderEmail = process.env.BREVO_SENDER_EMAIL?.trim() || 'no-reply@sporteefied.name.ng';
  const senderName = process.env.BREVO_SENDER_NAME?.trim() || 'Sporteefied';
  return { apiKey, senderEmail, senderName };
}

export function isEmailConfigured(): boolean {
  return Boolean(getConfig().apiKey);
}

export async function sendEmail(input: SendEmailInput): Promise<SendEmailResult> {
  const { apiKey, senderEmail, senderName } = getConfig();
  if (!apiKey) {
    return { ok: false, configured: false, error: 'Email provider not configured (missing BREVO_API_KEY).' };
  }

  try {
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'content-type': 'application/json',
        'api-key': apiKey,
      },
      body: JSON.stringify({
        sender: { name: senderName, email: senderEmail },
        to: input.to.map((t) => ({ email: t.email, name: t.name || undefined })),
        subject: input.subject,
        htmlContent: input.htmlContent,
        textContent: input.textContent,
      }),
      cache: 'no-store',
    });

    if (!res.ok) {
      // Do not surface provider response bodies (may contain sensitive details).
      return { ok: false, configured: true, error: `Email provider error (HTTP ${res.status}).` };
    }

    const body = (await res.json().catch(() => ({}))) as { messageId?: string };
    return { ok: true, id: body.messageId };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Email send failed';
    // Avoid leaking URLs/keys in error messages.
    return { ok: false, configured: true, error: message.replace(/https?:\/\/\S+/g, '[redacted]').slice(0, 200) };
  }
}
