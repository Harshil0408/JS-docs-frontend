import 'server-only';

export interface TransactionalEmailInput {
  to: string;
  subject: string;
  text: string;
  html: string;
  actionUrl: string;
}

export interface EmailDispatchResult {
  delivered: boolean;
  mode: 'resend' | 'dev-preview' | 'unconfigured';
  /** Populated strictly in non-production local dev when no email provider is configured */
  devPreviewUrl?: string;
}

export function isEmailProviderConfigured(): boolean {
  return Boolean(
    process.env.RESEND_API_KEY?.trim() && process.env.EMAIL_FROM?.trim()
  );
}

/**
 * Dispatches transactional auth emails (password reset, email verification).
 * Uses Resend HTTP API when `RESEND_API_KEY` + `EMAIL_FROM` are configured.
 * In local development without credentials, returns `mode: 'dev-preview'` with
 * the action URL so developers can test the full token flow safely.
 */
export async function sendTransactionalEmail(
  input: TransactionalEmailInput
): Promise<EmailDispatchResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim();

  if (apiKey && from) {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from,
          to: [input.to],
          subject: input.subject,
          text: input.text,
          html: input.html,
        }),
      });
      return { delivered: res.ok, mode: 'resend' };
    } catch {
      return { delivered: false, mode: 'resend' };
    }
  }

  if (process.env.NODE_ENV !== 'production') {
    return {
      delivered: false,
      mode: 'dev-preview',
      devPreviewUrl: input.actionUrl,
    };
  }

  return { delivered: false, mode: 'unconfigured' };
}
