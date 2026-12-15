import type { Metadata } from 'next';
import { VerifyEmailClient } from '@/components/auth/PasswordRecoveryClient';
import { PublicFooter } from '@/components/marketing/PublicFooter';
import { PublicNavbar } from '@/components/marketing/PublicNavbar';

export const metadata: Metadata = {
  title: 'Verify Email',
  description: 'Confirm your email address for Frontend Mastery Lab.',
  robots: { index: false, follow: false },
};

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const params = await searchParams;
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <PublicNavbar />
      <main className="mx-auto flex w-full max-w-[1440px] flex-1 items-center px-5 py-12 sm:px-8">
        <VerifyEmailClient token={params.token ?? ''} />
      </main>
      <PublicFooter />
    </div>
  );
}
