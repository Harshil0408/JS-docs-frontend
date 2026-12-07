'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShieldAlert, UserCheck, UserPlus } from 'lucide-react';
import {
  registerProfileAction,
  signInProfileAction,
} from '@/app/actions/auth.actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { OPTIONAL_CONSENT_PURPOSES } from '@/config/legal';
import { useLearningStore } from '@/stores/useLearningStore';
import { cn } from '@/lib/utils/cn';

export function LoginFormClient() {
  const router = useRouter();
  const switchProfile = useLearningStore((s) => s.switchProfile);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);

    const res = await signInProfileAction({ username, password });
    if (!res.ok || !res.profile) {
      setBusy(false);
      setError(res.error ?? 'Sign in failed.');
      return;
    }

    await switchProfile(res.profile.id);
    setBusy(false);
    router.push('/dashboard');
    router.refresh();
  };

  return (
    <div className="mx-auto w-full max-w-md space-y-5 rounded-md border border-border bg-surface p-6">
      <div className="space-y-1.5">
        <div className="flex items-center gap-2 text-accent">
          <UserCheck className="h-4 w-4" />
          <span className="font-mono text-[11px] uppercase tracking-wider">
            Account Sign In
          </span>
        </div>
        <h1 className="text-lg font-semibold tracking-tight text-foreground">
          Sign in to Frontend Mastery Lab
        </h1>
        <p className="text-xs text-muted-foreground">
          Load your saved roadmap mastery, coding solutions, practice sessions,
          and revision queue.
        </p>
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-sm border border-rose-500/40 bg-rose-500/10 p-2.5 text-xs text-rose-700 dark:text-rose-300"
        >
          {error}
        </div>
      ) : null}

      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3.5">
        <div className="space-y-1">
          <label
            htmlFor="login-username"
            className="text-xs font-medium text-foreground"
          >
            Username
          </label>
          <Input
            id="login-username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="ada_dev"
            autoComplete="username"
            required
          />
        </div>

        <div className="space-y-1">
          <label
            htmlFor="login-password"
            className="text-xs font-medium text-foreground"
          >
            Password
          </label>
          <Input
            id="login-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        </div>

        <Button type="submit" disabled={busy} className="w-full">
          {busy ? 'Verifying session…' : 'Sign In & Open Dashboard'}
        </Button>
      </form>

      <div className="space-y-2 border-t border-border pt-4 text-xs text-muted-foreground">
        <p>
          New here?{' '}
          <Link href="/register" className="font-medium text-accent hover:underline">
            Create a learner account
          </Link>{' '}
          or{' '}
          <Link href="/dashboard" className="font-medium text-foreground hover:underline">
            explore in Guest session mode
          </Link>
          .
        </p>
      </div>
    </div>
  );
}

export function RegisterFormClient() {
  const router = useRouter();
  const switchProfile = useLearningStore((s) => s.switchProfile);

  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [migrateAnon, setMigrateAnon] = useState(true);
  const [adultConfirmed, setAdultConfirmed] = useState(false);
  const [optionalConsents, setOptionalConsents] = useState<
    Record<string, boolean>
  >({
    optional_product_updates: false,
    optional_curriculum_research: false,
  });

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);

    const res = await registerProfileAction({
      username,
      displayName,
      password,
      migrateAnonProgress: migrateAnon,
      adultConfirmed,
      optionalConsents,
    });

    if (!res.ok || !res.profile) {
      setBusy(false);
      setError(res.error ?? 'Could not create account.');
      return;
    }

    await switchProfile(res.profile.id);
    setBusy(false);
    router.push('/dashboard');
    router.refresh();
  };

  return (
    <div className="mx-auto w-full max-w-lg space-y-5">
      <div className="rounded-md border border-border bg-surface p-6 space-y-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-accent">
            <UserPlus className="h-4 w-4" />
            <span className="font-mono text-[11px] uppercase tracking-wider">
              Create Learner Account
            </span>
          </div>
          <h1 className="text-lg font-semibold tracking-tight text-foreground">
            Create your Frontend Mastery Lab account
          </h1>
          <p className="text-xs text-muted-foreground">
            Data-minimized account: only a username, optional display name, and
            scrypt-hashed password are required. No email address or phone number
            is requested.
          </p>
        </div>

        {/* Independent Pre-Collection Privacy Notice */}
        <section
          aria-label="Account Registration Privacy Notice"
          className="rounded-md border border-border bg-surface-subtle/50 p-3.5 space-y-2 text-[11px] leading-relaxed text-muted-foreground"
        >
          <p className="font-semibold text-foreground">
            Privacy Notice (Independent Notice Before Account Creation)
          </p>
          <ul className="list-disc space-y-1 pl-4">
            <li>
              <strong className="text-foreground">What we store:</strong> your
              username, display name (optional), salted{' '}
              <code className="font-mono">scrypt</code> password hash, signed{' '}
              <code className="font-mono">HttpOnly</code> session cookie,
              progress, quiz attempts, code solutions, and privacy consent log.
            </li>
            <li>
              <strong className="text-foreground">Why:</strong> solely to authenticate
              you and persist your learning workspace state. We do not load ad
              trackers or third-party behavioral analytics.
            </li>
            <li>
              <strong className="text-foreground">Your rights &amp; deletion:</strong>{' '}
              export your data, withdraw optional consent, correct your display
              name, or permanently delete your account anytime in the{' '}
              <Link href="/privacy-rights" className="text-accent underline">
                Privacy Rights Portal
              </Link>
              . Read full details in our{' '}
              <Link href="/privacy-policy" className="text-accent underline">
                Privacy Policy
              </Link>
              .
            </li>
          </ul>
        </section>

        {error ? (
          <div
            role="alert"
            className="rounded-sm border border-rose-500/40 bg-rose-500/10 p-2.5 text-xs text-rose-700 dark:text-rose-300"
          >
            {error}
          </div>
        ) : null}

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3.5">
          <div className="space-y-1">
            <label
              htmlFor="reg-username"
              className="text-xs font-medium text-foreground"
            >
              Username (lowercase letters, numbers, -, _)
            </label>
            <Input
              id="reg-username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="ada_dev"
              autoComplete="username"
              required
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="reg-display"
              className="text-xs font-medium text-foreground"
            >
              Display Name (optional)
            </label>
            <Input
              id="reg-display"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Ada"
              autoComplete="name"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="reg-password"
              className="text-xs font-medium text-foreground"
            >
              Password (minimum 6 characters)
            </label>
            <Input
              id="reg-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              required
            />
          </div>

          <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
            <input
              type="checkbox"
              checked={migrateAnon}
              onChange={(e) => setMigrateAnon(e.target.checked)}
              className="rounded border-border accent-accent"
            />
            <span>Carry over any existing Guest session progress</span>
          </label>

          {/* Mandatory 18+ Policy Attestation */}
          <div className="rounded-sm border border-border bg-surface-subtle/35 p-3 space-y-2">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-foreground">
              <ShieldAlert className="h-3.5 w-3.5 text-amber-500" />
              <span>Minimum Age Eligibility (18+)</span>
            </div>
            <label className="flex items-start gap-2 text-xs text-foreground cursor-pointer">
              <input
                type="checkbox"
                checked={adultConfirmed}
                onChange={(e) => setAdultConfirmed(e.target.checked)}
                required
                className="mt-0.5 rounded border-border accent-accent"
              />
              <span>
                I confirm that I am at least <strong>18 years old</strong>, and I
                accept the{' '}
                <Link href="/terms" className="text-accent underline">
                  Terms of Service
                </Link>{' '}
                after reviewing the{' '}
                <Link href="/privacy-policy" className="text-accent underline">
                  Privacy Policy
                </Link>
                .
              </span>
            </label>
          </div>

          {/* Separate Optional Unchecked Consents */}
          <div className="space-y-2 rounded-sm border border-border p-3">
            <p className="text-[11px] font-semibold text-foreground">
              Optional Preferences (Never Required · Pre-Unchecked)
            </p>
            {OPTIONAL_CONSENT_PURPOSES.map((item) => {
              const checked = Boolean(optionalConsents[item.id]);
              return (
                <label
                  key={item.id}
                  className={cn(
                    'flex items-start gap-2 text-xs cursor-pointer',
                    checked ? 'text-foreground' : 'text-muted-foreground'
                  )}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) =>
                      setOptionalConsents((prev) => ({
                        ...prev,
                        [item.id]: e.target.checked,
                      }))
                    }
                    className="mt-0.5 rounded border-border accent-accent"
                  />
                  <span>
                    <strong className="font-medium text-foreground">
                      {item.title}:
                    </strong>{' '}
                    {item.description}
                  </span>
                </label>
              );
            })}
          </div>

          <Button type="submit" disabled={busy} className="w-full">
            {busy ? 'Creating Account…' : 'Create Account & Start Learning'}
          </Button>
        </form>

        <div className="border-t border-border pt-3 text-xs text-muted-foreground">
          Already have an account?{' '}
          <Link href="/login" className="font-medium text-accent hover:underline">
            Sign in instead
          </Link>
        </div>
      </div>
    </div>
  );
}
