import { NextResponse } from 'next/server';
import {
  completeOAuthCallback,
  type OAuthProviderId,
} from '@/server/services/oauth.service';

export const dynamic = 'force-dynamic';

export async function GET(
  request: Request,
  context: { params: Promise<{ provider: string }> }
) {
  const { provider } = await context.params;
  const reqUrl = new URL(request.url);
  const origin = reqUrl.origin;

  if (provider !== 'google' && provider !== 'github') {
    return NextResponse.redirect(new URL('/login?oauth_error=unsupported_provider', origin));
  }

  const oauthError = reqUrl.searchParams.get('error');
  const code = reqUrl.searchParams.get('code');
  const state = reqUrl.searchParams.get('state');

  if (oauthError || !code || !state) {
    const errUrl = new URL('/login', origin);
    errUrl.searchParams.set('oauth_error', oauthError || 'missing_oauth_code');
    errUrl.searchParams.set('provider', provider);
    return NextResponse.redirect(errUrl);
  }

  const result = await completeOAuthCallback({
    provider: provider as OAuthProviderId,
    code,
    state,
    origin,
  });

  if (!result.ok) {
    const errUrl = new URL('/login', origin);
    errUrl.searchParams.set('oauth_error', result.errorCode);
    errUrl.searchParams.set('provider', provider);
    return NextResponse.redirect(errUrl);
  }

  return NextResponse.redirect(new URL('/dashboard', origin));
}
