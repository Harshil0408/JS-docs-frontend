'use client';

import { useState } from 'react';
import { CheckCircle2, KeyRound, MailCheck } from 'lucide-react';
import {
  changePasswordAction,
  requestEmailVerificationAction,
} from '@/app/actions/auth.actions';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function AccountSecurityCardClient({
  authenticated,
  email,
  verifiedAt,
}: {
  authenticated: boolean;
  email: string | null;
  verifiedAt: string | null;
}) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [busyPass, setBusyPass] = useState(false);
  const [passMsg, setPassMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const [busyVerify, setBusyVerify] = useState(false);
  const [verifyMsg, setVerifyMsg] = useState<{
    ok: boolean;
    text: string;
    devUrl?: string;
  } | null>(null);

  if (!authenticated) {
    return null;
  }

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyPass(true);
    setPassMsg(null);
    const res = await changePasswordAction({ currentPassword, newPassword });
    setBusyPass(false);
    if (!res.ok) {
      setPassMsg({ ok: false, text: res.error ?? 'Could not update password.' });
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
    setPassMsg({ ok: true, text: 'Password updated successfully.' });
  };

  const handleResendVerify = async () => {
    setBusyVerify(true);
    setVerifyMsg(null);
    const res = await requestEmailVerificationAction();
    setBusyVerify(false);
    if (!res.ok) {
      setVerifyMsg({ ok: false, text: res.error ?? 'Could not send link.' });
      return;
    }
    setVerifyMsg({
      ok: true,
      text: res.message ?? 'Verification link prepared.',
      devUrl: res.devPreviewUrl,
    });
  };

  return (
    <section className="rounded-md border border-border bg-surface p-5 space-y-5">
      <div className="space-y-1 border-b border-border pb-3">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <KeyRound className="h-4 w-4 text-accent" />
          <span>Account Security &amp; Email Verification</span>
        </h2>
        <p className="text-xs text-muted-foreground">
          Verify your email address and update your account password anytime.
        </p>
      </div>

      {/* Email verification status */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-border bg-surface-subtle/40 p-3 text-xs">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <MailCheck className="h-3.5 w-3.5 text-accent" />
            <span className="font-medium text-foreground">
              {email ?? 'No email on file'}
            </span>
            <Badge variant={verifiedAt ? 'success' : 'warning'}>
              {verifiedAt ? 'Verified' : 'Unverified'}
            </Badge>
          </div>
          {verifiedAt ? (
            <p className="text-[11px] text-muted-foreground">
              Verified on {new Date(verifiedAt).toLocaleDateString()}
            </p>
          ) : null}
        </div>

        {!verifiedAt && email ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={busyVerify}
            onClick={() => void handleResendVerify()}
          >
            {busyVerify ? 'Sending…' : 'Send Verification Link'}
          </Button>
        ) : null}
      </div>

      {verifyMsg ? (
        <div className="space-y-1 rounded-sm border border-border bg-surface-subtle/40 p-2.5 text-xs">
          <p className={verifyMsg.ok ? 'text-foreground' : 'text-rose-500'}>
            {verifyMsg.text}
          </p>
          {verifyMsg.devUrl ? (
            <p className="break-all font-mono text-[11px] text-accent">
              Local dev link:{' '}
              <a href={verifyMsg.devUrl} className="underline">
                {verifyMsg.devUrl}
              </a>
            </p>
          ) : null}
        </div>
      ) : null}

      {/* Change Password */}
      <form onSubmit={(e) => void handleChangePassword(e)} className="space-y-3 max-w-md">
        <p className="text-xs font-semibold text-foreground">Change Password</p>
        {passMsg ? (
          <div className="flex items-center gap-1.5 text-xs">
            {passMsg.ok ? (
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
            ) : null}
            <span
              className={
                passMsg.ok
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-rose-600 dark:text-rose-400'
              }
            >
              {passMsg.text}
            </span>
          </div>
        ) : null}
        <div className="grid gap-2.5 sm:grid-cols-2">
          <Input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Current password"
            autoComplete="current-password"
            required
          />
          <Input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="New password (min 6)"
            minLength={6}
            autoComplete="new-password"
            required
          />
        </div>
        <Button type="submit" size="sm" disabled={busyPass}>
          {busyPass ? 'Updating…' : 'Update Password'}
        </Button>
      </form>
    </section>
  );
}
