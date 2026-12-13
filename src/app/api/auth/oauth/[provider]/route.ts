import { NextResponse } from 'next/server';
import {
  beginOAuthRedirect,
  type OAuthProviderId,
} from '@/server/services/oauth.service';

export const dynamic = 'force-dynamic';

export async function GET(
  request: Request,
  context: { params: Promise<{ provider: string }> }
) {
  const { provider } = await context.params;
  if (provider !== 'google' && provider !== 'github') {
    return NextResponse.json({ error: 'Unsupported OAuth provider' }, { status: 400 });
  }

  const origin = new URL(request.url).origin;
  const result = await beginOAuthRedirect(provider as OAuthProviderId, origin);

  if (!result.ok) {
    const fallback = new URL('/login', origin);
    fallback.searchParams.set('oauth_error', result.errorCode);
    fallback.searchParams.set('provider', provider);
    return NextResponse.redirect(fallback);
  }

  return NextResponse.redirect(result.url);
}
