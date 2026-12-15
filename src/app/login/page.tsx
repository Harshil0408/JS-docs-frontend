import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { LoginFormClient } from '@/components/auth/AuthFormsClient';
import { PublicFooter } from '@/components/marketing/PublicFooter';
import { PublicNavbar } from '@/components/marketing/PublicNavbar';
import { FrostedCorners } from '@/features/winter-effects';
import { getReadOnlyServerSession } from '@/server/services/auth.service';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Sign In',
  description:
    'Sign in to your Frontend Mastery Lab account with email & password, Google, or GitHub.',
  robots: {
    index: false,
    follow: true,
  },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ oauth_error?: string; provider?: string }>;
}) {
  const session = await getReadOnlyServerSession();
  if (session.isAuthenticated) {
    redirect('/dashboard');
  }

  const params = await searchParams;

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <PublicNavbar />
      <main className="relative flex flex-1 items-center justify-center overflow-hidden px-4 py-12 sm:px-6">
        <FrostedCorners />
        <LoginFormClient
          oauthError={params.oauth_error}
          oauthProvider={params.provider}
        />
      </main>
      <PublicFooter />
    </div>
  );
}
