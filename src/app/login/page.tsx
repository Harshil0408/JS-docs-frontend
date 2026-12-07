import type { Metadata } from 'next';
import { LoginFormClient } from '@/components/auth/AuthFormsClient';
import { PublicFooter } from '@/components/marketing/PublicFooter';
import { PublicNavbar } from '@/components/marketing/PublicNavbar';

export const metadata: Metadata = {
  title: 'Sign In',
  description:
    'Sign in to your Frontend Mastery Lab account to access synced curriculum progress and coding submissions.',
  robots: {
    index: false,
    follow: true,
  },
};

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <PublicNavbar />
      <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6">
        <LoginFormClient />
      </main>
      <PublicFooter />
    </div>
  );
}
