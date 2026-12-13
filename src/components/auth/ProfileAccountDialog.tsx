'use client';

import { useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  LogOut,
  Mail,
  Settings,
  ShieldCheck,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import {
  registerProfileAction,
  signInProfileAction,
  signOutProfileAction,
} from '@/app/actions/auth.actions';
import { OAuthProviderButtons } from '@/components/auth/AuthFormsClient';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useLearningStore } from '@/stores/useLearningStore';
import { cn } from '@/lib/utils/cn';

const NOOP_SUBSCRIBE = () => () => {};

function formatProviderLabel(
  provider?: 'credentials' | 'google' | 'github'
): string {
  if (provider === 'google') return 'Google OAuth';
  if (provider === 'github') return 'GitHub OAuth';
  return 'Email & Password';
}

export function ProfileAccountDialog() {
  const router = useRouter();
  const hydratedClient = useSyncExternalStore(
    NOOP_SUBSCRIBE,
    () => true,
    () => false
  );

  const serverProfile = useLearningStore((s) => s.serverProfile);
  const switchProfile = useLearningStore((s) => s.switchProfile);

  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'signin' | 'signup'>('signin');

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [regEmail, setRegEmail] = useState('');
  const [regDisplayName, setRegDisplayName] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [adultConfirmed, setAdultConfirmed] = useState(false);
  const [optionalUpdates, setOptionalUpdates] = useState(false);
  const [migrateAnon, setMigrateAnon] = useState(true);

  const [status, setStatus] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);
  const [busy, setBusy] = useState(false);

  const activeProfile = hydratedClient ? serverProfile : null;

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setStatus(null);
    const res = await signInProfileAction({
      email: loginEmail,
      password: loginPassword,
    });
    if (!res.ok || !res.profile) {
      setBusy(false);
      setStatus({ type: 'err', text: res.error ?? 'Sign in failed.' });
      return;
    }

    await switchProfile(res.profile.id);
    setLoginPassword('');
    setBusy(false);
    router.refresh();
    setOpen(false);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setStatus(null);

    const res = await registerProfileAction({
      email: regEmail,
      username: regUsername,
      displayName: regDisplayName,
      password: regPassword,
      migrateAnonProgress: migrateAnon,
      adultConfirmed,
      optionalConsents: {
        optional_product_updates: optionalUpdates,
      },
    });
    if (!res.ok || !res.profile) {
      setBusy(false);
      setStatus({ type: 'err', text: res.error ?? 'Could not create account.' });
      return;
    }

    await switchProfile(res.profile.id);
    setRegEmail('');
    setRegUsername('');
    setRegDisplayName('');
    setRegPassword('');
    setAdultConfirmed(false);
    setOptionalUpdates(false);
    setBusy(false);
    router.refresh();
    setOpen(false);
  };

  const handleSignOut = async () => {
    setBusy(true);
    setStatus(null);
    await signOutProfileAction();
    await switchProfile('anon');
    setBusy(false);
    router.refresh();
    setOpen(false);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) {
          setStatus(null);
        }
      }}
    >
      <DialogTrigger asChild>
        <button
          type="button"
          className="flex w-full cursor-pointer items-center justify-between rounded-sm border border-border bg-surface-subtle/50 px-2.5 py-1.5 text-xs text-foreground transition-colors hover:border-accent/50 hover:bg-surface-subtle"
          aria-label="Open learner profile and account menu"
        >
          <span className="flex min-w-0 items-center gap-2">
            <UserCheck className="h-3.5 w-3.5 shrink-0 text-accent" />
            <span className="truncate font-medium">
              {activeProfile ? activeProfile.displayName : 'Guest Learner'}
            </span>
          </span>
          <Badge variant={activeProfile ? 'accent' : 'outline'} className="text-[9px]">
            {activeProfile ? `@${activeProfile.username}` : 'Sign In'}
          </Badge>
        </button>
      </DialogTrigger>

      <DialogContent className="max-w-md">
        {activeProfile ? (
          <>
            <DialogHeader>
              <DialogTitle>Your Account</DialogTitle>
              <DialogDescription>
                Signed in with an isolated server session. Your roadmap mastery,
                practice history, and code solutions sync automatically.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="space-y-2 rounded-md border border-border bg-surface-subtle/40 p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {activeProfile.displayName}
                    </p>
                    <p className="truncate font-mono text-[11px] text-muted-foreground">
                      @{activeProfile.username}
                    </p>
                  </div>
                  <Badge variant="accent" className="shrink-0 text-[10px]">
                    {formatProviderLabel(activeProfile.authProvider)}
                  </Badge>
                </div>

                {activeProfile.email ? (
                  <div className="flex items-center gap-1.5 border-t border-border/60 pt-2 text-xs text-muted-foreground">
                    <Mail className="h-3.5 w-3.5 shrink-0 text-accent" />
                    <span className="truncate">{activeProfile.email}</span>
                  </div>
                ) : null}
              </div>

              <div className="grid grid-cols-1 gap-1.5">
                <Link
                  href="/dashboard"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2 rounded-sm border border-border bg-surface px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-surface-subtle"
                >
                  <LayoutDashboard className="h-3.5 w-3.5 text-accent" />
                  <span>Overview Dashboard</span>
                </Link>
                <Link
                  href="/settings"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2 rounded-sm border border-border bg-surface px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-surface-subtle"
                >
                  <Settings className="h-3.5 w-3.5 text-accent" />
                  <span>Workspace Settings</span>
                </Link>
                <Link
                  href="/privacy-rights"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2 rounded-sm border border-border bg-surface px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-surface-subtle"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-accent" />
                  <span>Privacy Rights &amp; Data Export</span>
                </Link>
              </div>

              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={busy}
                onClick={() => void handleSignOut()}
                className="w-full"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>{busy ? 'Signing Out…' : 'Sign Out'}</span>
              </Button>
            </div>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Sign In or Create Account</DialogTitle>
              <DialogDescription>
                Sign in with Google, GitHub, or email and password to persist
                progress, practice history, and code solutions across devices.
              </DialogDescription>
            </DialogHeader>

            {status ? (
              <div
                className={cn(
                  'rounded-sm border p-2.5 text-xs',
                  status.type === 'ok'
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                    : 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                )}
              >
                {status.text}
              </div>
            ) : null}

            <OAuthProviderButtons
              mode={activeTab === 'signup' ? 'signup' : 'signin'}
            />

            <Tabs
              value={activeTab}
              onValueChange={(v) => setActiveTab(v as 'signin' | 'signup')}
            >
              <TabsList className="w-full justify-start">
                <TabsTrigger value="signin">Sign In</TabsTrigger>
                <TabsTrigger value="signup" className="gap-1">
                  <UserPlus className="h-3 w-3" />
                  <span>Create Account</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="signin" className="pt-2">
                <form
                  onSubmit={(e) => void handleSignIn(e)}
                  className="space-y-3"
                >
                  <div className="space-y-1">
                    <label className="text-[11px] font-medium text-muted-foreground">
                      Email address
                    </label>
                    <Input
                      type="email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="ada@example.com"
                      autoComplete="email"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-medium text-muted-foreground">
                      Password
                    </label>
                    <Input
                      type="password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      autoComplete="current-password"
                      required
                    />
                  </div>
                  <Button
                    type="submit"
                    size="sm"
                    disabled={busy}
                    className="w-full"
                  >
                    {busy ? 'Verifying…' : 'Sign In & Load Progress'}
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="signup" className="pt-2">
                <form
                  onSubmit={(e) => void handleRegister(e)}
                  className="space-y-3"
                >
                  <div className="space-y-1">
                    <label className="text-[11px] font-medium text-muted-foreground">
                      Email address
                    </label>
                    <Input
                      type="email"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="ada@example.com"
                      autoComplete="email"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-[11px] font-medium text-muted-foreground">
                        Display Name (optional)
                      </label>
                      <Input
                        value={regDisplayName}
                        onChange={(e) => setRegDisplayName(e.target.value)}
                        placeholder="Ada Lovelace"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] font-medium text-muted-foreground">
                        Username (optional)
                      </label>
                      <Input
                        value={regUsername}
                        onChange={(e) => setRegUsername(e.target.value)}
                        placeholder="ada_dev"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-medium text-muted-foreground">
                      Password (min 6 characters)
                    </label>
                    <Input
                      type="password"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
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
                    <span>Copy current Guest progress into this account</span>
                  </label>
                  <label className="flex cursor-pointer items-start gap-2 text-xs text-foreground">
                    <input
                      type="checkbox"
                      checked={adultConfirmed}
                      onChange={(e) => setAdultConfirmed(e.target.checked)}
                      required
                      className="mt-0.5 rounded border-border accent-accent"
                    />
                    <span>
                      I confirm I am 18 years of age or older and have read the{' '}
                      <Link
                        href="/privacy-policy"
                        className="text-accent underline"
                      >
                        Privacy Policy
                      </Link>{' '}
                      and{' '}
                      <Link href="/terms" className="text-accent underline">
                        Terms
                      </Link>
                      .
                    </span>
                  </label>
                  <label className="flex cursor-pointer items-start gap-2 text-xs text-muted-foreground">
                    <input
                      type="checkbox"
                      checked={optionalUpdates}
                      onChange={(e) => setOptionalUpdates(e.target.checked)}
                      className="mt-0.5 rounded border-border accent-accent"
                    />
                    <span>
                      (Optional) Record consent for curriculum update notices
                    </span>
                  </label>
                  <Button
                    type="submit"
                    size="sm"
                    disabled={busy}
                    className="w-full"
                  >
                    {busy ? 'Creating…' : 'Create Account'}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
