import type { Metadata } from 'next';
import { ResetPasswordFormClient } from '@/components/auth/PasswordRecoveryClient';
import { PublicFooter } from '@/components/marketing/PublicFooter';
import { PublicNavbar } from '@/components/marketing/PublicNavbar';
import { FrostedCorners } from '@/features/winter-effects';

export const metadata: Metadata = {
  title: 'Reset Password',
  description: 'Set a new password using your one-time reset token.',
  robots: { index: false, follow: false },
};

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const params = await searchParams;
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <PublicNavbar />
      <main className="relative mx-auto flex w-full max-w-[1440px] flex-1 items-center overflow-hidden px-5 py-12 sm:px-8">
        <FrostedCorners />
        <ResetPasswordFormClient token={params.token ?? ''} />
      </main>
      <PublicFooter />
    </div>
  );
}
