'use client';

import { useEffect, useState } from 'react';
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

function GoogleMark() {
  return (
    <svg
      className="h-4 w-4 shrink-0"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.64Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.44 1.14-4.06 1.14-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.28A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.28v-3.1H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.38l4-3.1Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.62l4 3.1C6.23 6.88 8.88 4.77 12 4.77Z"
      />
    </svg>
  );
}

function GitHubMark() {
  return (
    <svg
      className="h-4 w-4 shrink-0 fill-current"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12Z"
      />
    </svg>
  );
}

export function OAuthProviderButtons({
  mode = 'signin',
}: {
  mode?: 'signin' | 'signup';
}) {
  const verb = mode === 'signup' ? 'Continue' : 'Sign in';

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => window.location.assign('/api/auth/oauth/google')}
          className="inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-md border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:border-accent/50 hover:bg-surface-subtle"
        >
          <GoogleMark />
          <span>{verb} with Google</span>
        </button>
        <button
          type="button"
          onClick={() => window.location.assign('/api/auth/oauth/github')}
          className="inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-md border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:border-accent/50 hover:bg-surface-subtle"
        >
          <GitHubMark />
          <span>{verb} with GitHub</span>
        </button>
      </div>

      <div className="relative flex items-center py-0.5">
        <div className="flex-1 border-t border-border" />
        <span className="px-2.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          or continue with email
        </span>
        <div className="flex-1 border-t border-border" />
      </div>
    </div>
  );
}

function formatOAuthError(code?: string, provider?: string): string | null {
  if (!code) return null;
  const label =
    provider === 'google'
      ? 'Google'
      : provider === 'github'
        ? 'GitHub'
        : 'OAuth';

  switch (code) {
    case 'provider_not_configured':
      return `${label} sign-in is not configured on this server yet. Set ${
        provider === 'github'
          ? 'GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET'
          : 'GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET'
      } in .env.local, or sign in with your email and password below.`;
    case 'access_denied':
      return `${label} sign-in was cancelled. You can retry anytime or sign in with email and password.`;
    case 'invalid_state':
      return `${label} sign-in verification expired. Please try clicking Continue with ${label} again.`;
    case 'email_required':
      return `${label} did not share a verified email address. Please ensure your account has a verified email or use email & password sign-in.`;
    default:
      return `${label} sign-in could not be completed (${code}). Please try again or use email & password.`;
  }
}

export function LoginFormClient({
  oauthError,
  oauthProvider,
}: {
  oauthError?: string;
  oauthProvider?: string;
} = {}) {
  const router = useRouter();
  const serverProfile = useLearningStore((s) => s.serverProfile);
  const switchProfile = useLearningStore((s) => s.switchProfile);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(() =>
    formatOAuthError(oauthError, oauthProvider)
  );

  useEffect(() => {
    if (serverProfile) {
      router.replace('/dashboard');
    }
  }, [serverProfile, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);

    const res = await signInProfileAction({ email, password });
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
          className="rounded-sm border border-rose-500/40 bg-rose-500/10 p-2.5 text-xs leading-relaxed text-rose-700 dark:text-rose-300"
        >
          {error}
        </div>
      ) : null}

      <OAuthProviderButtons mode="signin" />

      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3.5">
        <div className="space-y-1">
          <label
            htmlFor="login-email"
            className="text-xs font-medium text-foreground"
          >
            Email address
          </label>
          <Input
            id="login-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ada@example.com"
            autoComplete="email"
            required
          />
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <label
              htmlFor="login-password"
              className="text-xs font-medium text-foreground"
            >
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-[11px] font-medium text-accent hover:underline"
            >
              Forgot password?
            </Link>
          </div>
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
  const serverProfile = useLearningStore((s) => s.serverProfile);
  const switchProfile = useLearningStore((s) => s.switchProfile);

  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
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

  useEffect(() => {
    if (serverProfile) {
      router.replace('/dashboard');
    }
  }, [serverProfile, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);

    const res = await registerProfileAction({
      email,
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
      <div className="space-y-4 rounded-md border border-border bg-surface p-6">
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
            Sign up with Google, GitHub, or your email and password to persist
            roadmap progress, code solutions, and revision queues across
            sessions.
          </p>
        </div>

        <OAuthProviderButtons mode="signup" />

        {/* Independent Pre-Collection Privacy Notice */}
        <section
          aria-label="Account Registration Privacy Notice"
          className="space-y-2 rounded-md border border-border bg-surface-subtle/50 p-3.5 text-[11px] leading-relaxed text-muted-foreground"
        >
          <p className="font-semibold text-foreground">
            Privacy Notice (Independent Notice Before Account Creation)
          </p>
          <ul className="list-disc space-y-1 pl-4">
            <li>
              <strong className="text-foreground">What we store:</strong> your
              email address, optional display name &amp; username, salted{' '}
              <code className="font-mono">scrypt</code> password hash (or
              Google/GitHub account link), signed{' '}
              <code className="font-mono">HttpOnly</code> session cookie,
              progress, quiz attempts, code solutions, and privacy consent log.
            </li>
            <li>
              <strong className="text-foreground">Why:</strong> solely to
              authenticate you and persist your learning workspace state. We do
              not load ad trackers or third-party behavioral analytics.
            </li>
            <li>
              <strong className="text-foreground">
                Your rights &amp; deletion:
              </strong>{' '}
              export your data, withdraw optional consent, correct your profile,
              or permanently delete your account anytime in the{' '}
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
              htmlFor="reg-email"
              className="text-xs font-medium text-foreground"
            >
              Email address
            </label>
            <Input
              id="reg-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ada@example.com"
              autoComplete="email"
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
                placeholder="Ada Lovelace"
                autoComplete="name"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="reg-username"
                className="text-xs font-medium text-foreground"
              >
                Username (optional)
              </label>
              <Input
                id="reg-username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="ada_dev"
                autoComplete="username"
              />
            </div>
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
              minLength={6}
              required
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
            <input
              type="checkbox"
              checked={migrateAnon}
              onChange={(e) => setMigrateAnon(e.target.checked)}
              className="rounded border-border accent-accent"
            />
            <span>Carry over any existing Guest session progress</span>
          </label>

          {/* Mandatory 18+ Policy Attestation */}
          <div className="space-y-2 rounded-sm border border-border bg-surface-subtle/35 p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-foreground">
              <ShieldAlert className="h-3.5 w-3.5 text-amber-500" />
              <span>Minimum Age Eligibility (18+)</span>
            </div>
            <label className="flex cursor-pointer items-start gap-2 text-xs text-foreground">
              <input
                type="checkbox"
                checked={adultConfirmed}
                onChange={(e) => setAdultConfirmed(e.target.checked)}
                required
                className="mt-0.5 rounded border-border accent-accent"
              />
              <span>
                I confirm that I am at least <strong>18 years old</strong>, and
                I accept the{' '}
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
                    'flex cursor-pointer items-start gap-2 text-xs',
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
