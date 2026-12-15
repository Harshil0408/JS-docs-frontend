import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { RegisterFormClient } from '@/components/auth/AuthFormsClient';
import { PublicFooter } from '@/components/marketing/PublicFooter';
import { PublicNavbar } from '@/components/marketing/PublicNavbar';
import { FrostedCorners } from '@/features/winter-effects';
import { getReadOnlyServerSession } from '@/server/services/auth.service';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Create Account',
  description:
    'Create a learner account on Frontend Mastery Lab using email & password, Google, or GitHub.',
  robots: {
    index: false,
    follow: true,
  },
};

export default async function RegisterPage() {
  const session = await getReadOnlyServerSession();
  if (session.isAuthenticated) {
    redirect('/dashboard');
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <PublicNavbar />
      <main className="relative flex flex-1 items-center justify-center overflow-hidden px-4 py-12 sm:px-6">
        <FrostedCorners />
        <RegisterFormClient />
      </main>
      <PublicFooter />
    </div>
  );
}
