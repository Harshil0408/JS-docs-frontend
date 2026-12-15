import type { Metadata } from 'next';
import { ForgotPasswordFormClient } from '@/components/auth/PasswordRecoveryClient';
import { PublicFooter } from '@/components/marketing/PublicFooter';
import { PublicNavbar } from '@/components/marketing/PublicNavbar';
import { FrostedCorners } from '@/features/winter-effects';

export const metadata: Metadata = {
  title: 'Forgot Password',
  description: 'Request a one-time password reset link for your Frontend Mastery Lab account.',
  robots: { index: false, follow: false },
};

export default function ForgotPasswordPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <PublicNavbar />
      <main className="relative mx-auto flex w-full max-w-[1440px] flex-1 items-center overflow-hidden px-5 py-12 sm:px-8">
        <FrostedCorners />
        <ForgotPasswordFormClient />
      </main>
      <PublicFooter />
    </div>
  );
}
