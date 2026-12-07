import type { Metadata } from 'next';
import { RegisterFormClient } from '@/components/auth/AuthFormsClient';
import { PublicFooter } from '@/components/marketing/PublicFooter';
import { PublicNavbar } from '@/components/marketing/PublicNavbar';

export const metadata: Metadata = {
  title: 'Create Account',
  description:
    'Create a privacy-minimal learner account on Frontend Mastery Lab with transparent notice and isolated progress.',
  robots: {
    index: false,
    follow: true,
  },
};

export default function RegisterPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <PublicNavbar />
      <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6">
        <RegisterFormClient />
      </main>
      <PublicFooter />
    </div>
  );
}
