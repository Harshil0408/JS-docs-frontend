'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, KeyRound, MailCheck } from 'lucide-react';
import {
  requestPasswordResetAction,
  resetPasswordAction,
  verifyEmailTokenAction,
} from '@/app/actions/auth.actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function ForgotPasswordFormClient() {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [devUrl, setDevUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setMessage(null);
    setDevUrl(null);
    const res = await requestPasswordResetAction({ email });
    setBusy(false);
    if (!res.ok) {
      setError(res.error ?? 'Could not process reset request.');
      return;
    }
    setMessage(
      res.message ??
        'If an account exists for that email, a password reset link has been prepared.'
    );
    if (res.devPreviewUrl) setDevUrl(res.devPreviewUrl);
  };

  return (
    <div className="mx-auto w-full max-w-md space-y-5 rounded-md border border-border bg-surface p-6">
      <div className="space-y-1.5">
        <div className="flex items-center gap-2 text-accent">
          <KeyRound className="h-4 w-4" />
          <span className="font-mono text-[11px] uppercase tracking-wider">
            Password Recovery
          </span>
        </div>
        <h1 className="text-lg font-semibold tracking-tight text-foreground">
          Reset your password
        </h1>
        <p className="text-xs text-muted-foreground">
          Enter your account email and we will generate a one-time reset link
          valid for 30 minutes.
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

      {message ? (
        <div className="space-y-2 rounded-sm border border-emerald-500/35 bg-emerald-500/10 p-3 text-xs text-foreground">
          <p>{message}</p>
          {devUrl ? (
            <p className="break-all font-mono text-[11px] text-accent">
              Local dev preview link:{' '}
              <a href={devUrl} className="underline">
                {devUrl}
              </a>
            </p>
          ) : null}
        </div>
      ) : null}

      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3.5">
        <div className="space-y-1">
          <label
            htmlFor="forgot-email"
            className="text-xs font-medium text-foreground"
          >
            Email address
          </label>
          <Input
            id="forgot-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ada@example.com"
            autoComplete="email"
            required
          />
        </div>
        <Button type="submit" disabled={busy} className="w-full">
          {busy ? 'Generating reset link…' : 'Send Reset Link'}
        </Button>
      </form>

      <div className="border-t border-border pt-3 text-xs text-muted-foreground">
        Remembered your password?{' '}
        <Link href="/login" className="font-medium text-accent hover:underline">
          Back to Sign In
        </Link>
      </div>
    </div>
  );
}

export function ResetPasswordFormClient({ token }: { token: string }) {
  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setBusy(true);
    setError(null);
    const res = await resetPasswordAction({ token, newPassword });
    setBusy(false);
    if (!res.ok) {
      setError(res.error ?? 'Could not reset password.');
      return;
    }
    setDone(true);
  };

  if (!token) {
    return (
      <div className="mx-auto w-full max-w-md space-y-3 rounded-md border border-border bg-surface p-6 text-xs">
        <h1 className="text-base font-semibold text-foreground">
          Missing Reset Token
        </h1>
        <p className="text-muted-foreground">
          This password reset link is incomplete. Please request a fresh link.
        </p>
        <Link
          href="/forgot-password"
          className="inline-block font-medium text-accent hover:underline"
        >
          Request New Reset Link →
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-md space-y-5 rounded-md border border-border bg-surface p-6">
      <div className="space-y-1.5">
        <h1 className="text-lg font-semibold tracking-tight text-foreground">
          Choose a new password
        </h1>
        <p className="text-xs text-muted-foreground">
          Your new password must be at least 6 characters. All older sessions
          will be revoked automatically.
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

      {done ? (
        <div className="space-y-3 rounded-sm border border-emerald-500/35 bg-emerald-500/10 p-4 text-xs">
          <div className="flex items-center gap-2 font-semibold text-foreground">
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            <span>Password updated cleanly</span>
          </div>
          <p className="text-muted-foreground">
            You can now sign in using your new password.
          </p>
          <Link
            href="/login"
            className="inline-flex h-8 items-center rounded-md bg-accent px-4 font-semibold text-accent-foreground"
          >
            Sign In Now
          </Link>
        </div>
      ) : (
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3.5">
          <div className="space-y-1">
            <label
              htmlFor="new-pass"
              className="text-xs font-medium text-foreground"
            >
              New password
            </label>
            <Input
              id="new-pass"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              minLength={6}
              autoComplete="new-password"
              required
            />
          </div>
          <div className="space-y-1">
            <label
              htmlFor="confirm-pass"
              className="text-xs font-medium text-foreground"
            >
              Confirm new password
            </label>
            <Input
              id="confirm-pass"
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              minLength={6}
              autoComplete="new-password"
              required
            />
          </div>
          <Button type="submit" disabled={busy} className="w-full">
            {busy ? 'Updating password…' : 'Update Password'}
          </Button>
        </form>
      )}
    </div>
  );
}

export function VerifyEmailClient({ token }: { token: string }) {
  const [state, setState] = useState<'verifying' | 'ok' | 'err'>(
    token ? 'verifying' : 'err'
  );
  const [error, setError] = useState<string | null>(
    token ? null : 'Missing email verification token.'
  );

  useEffect(() => {
    if (!token) return;
    let active = true;
    void verifyEmailTokenAction(token).then((res) => {
      if (!active) return;
      if (res.ok) {
        setState('ok');
      } else {
        setState('err');
        setError(res.error ?? 'Verification failed.');
      }
    });
    return () => {
      active = false;
    };
  }, [token]);

  return (
    <div className="mx-auto w-full max-w-md space-y-4 rounded-md border border-border bg-surface p-6 text-xs">
      <div className="flex items-center gap-2 text-accent">
        <MailCheck className="h-4 w-4" />
        <span className="font-mono text-[11px] uppercase tracking-wider">
          Email Verification
        </span>
      </div>
      {state === 'verifying' ? (
        <p className="text-muted-foreground">Verifying your email address…</p>
      ) : state === 'ok' ? (
        <div className="space-y-3">
          <h1 className="text-base font-semibold text-foreground">
            Email address verified
          </h1>
          <p className="text-muted-foreground">
            Your email has been confirmed on your account.
          </p>
          <Link
            href="/dashboard"
            className="inline-flex h-8 items-center rounded-md bg-accent px-4 font-semibold text-accent-foreground"
          >
            Open Dashboard
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          <h1 className="text-base font-semibold text-foreground">
            Verification failed
          </h1>
          <p className="text-rose-600 dark:text-rose-400">{error}</p>
          <Link
            href="/settings"
            className="inline-block font-medium text-accent hover:underline"
          >
            Request a new verification link in Settings →
          </Link>
        </div>
      )}
    </div>
  );
}
