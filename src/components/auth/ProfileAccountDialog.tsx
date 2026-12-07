'use client';

import { useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LogOut, UserCheck, UserPlus, Users } from 'lucide-react';
import {
  registerProfileAction,
  signInProfileAction,
  signOutProfileAction,
} from '@/app/actions/auth.actions';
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

export function ProfileAccountDialog() {
  const router = useRouter();
  const hydratedClient = useSyncExternalStore(
    NOOP_SUBSCRIBE,
    () => true,
    () => false
  );

  const serverProfile = useLearningStore((s) => s.serverProfile);
  const serverProfiles = useLearningStore((s) => s.serverProfiles);
  const switchProfile = useLearningStore((s) => s.switchProfile);

  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'profiles' | 'signin' | 'signup'>(
    'profiles'
  );

  const [loginUser, setLoginUser] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [regUsername, setRegUsername] = useState('');
  const [regDisplayName, setRegDisplayName] = useState('');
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
  const profiles = hydratedClient ? serverProfiles : [];

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setStatus(null);
    const res = await signInProfileAction({
      username: loginUser,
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
    setStatus({
      type: 'ok',
      text: `Signed in as ${res.profile.displayName}.`,
    });
    router.refresh();
    setOpen(false);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setStatus(null);

    const res = await registerProfileAction({
      username: regUsername,
      displayName: regDisplayName,
      password: regPassword,
      migrateAnonProgress: !activeProfile && migrateAnon,
      adultConfirmed,
      optionalConsents: {
        optional_product_updates: optionalUpdates,
      },
    });
    if (!res.ok || !res.profile) {
      setBusy(false);
      setStatus({ type: 'err', text: res.error ?? 'Could not create profile.' });
      return;
    }

    await switchProfile(res.profile.id);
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
    setStatus({ type: 'ok', text: 'Switched to anonymous session.' });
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
          setActiveTab(profiles.length > 0 ? 'profiles' : 'signup');
        }
      }}
    >
      <DialogTrigger asChild>
        <button
          type="button"
          className="flex w-full items-center justify-between rounded-sm border border-border bg-surface-subtle/50 px-2.5 py-1.5 text-xs text-foreground transition-colors hover:border-accent/50 hover:bg-surface-subtle cursor-pointer"
          aria-label="Open learner profile and account menu"
        >
          <span className="flex items-center gap-2 min-w-0">
            <UserCheck className="h-3.5 w-3.5 shrink-0 text-accent" />
            <span className="truncate font-medium">
              {activeProfile ? activeProfile.displayName : 'Guest Learner'}
            </span>
          </span>
          <Badge variant={activeProfile ? 'accent' : 'outline'} className="text-[9px]">
            {activeProfile ? `@${activeProfile.username}` : 'Session'}
          </Badge>
        </button>
      </DialogTrigger>

      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Learner Profiles (Server Session)</DialogTitle>
          <DialogDescription>
            Each profile keeps isolated progress, practice history, spaced revision schedules, and code solutions on the server via signed HttpOnly session cookies. Passwords are salted and hashed with scrypt.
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

        <Tabs
          value={activeTab}
          onValueChange={(v) => setActiveTab(v as 'profiles' | 'signin' | 'signup')}
        >
          <TabsList className="w-full justify-start">
            <TabsTrigger value="profiles" className="gap-1">
              <Users className="h-3 w-3" />
              <span>Profiles ({profiles.length + 1})</span>
            </TabsTrigger>
            <TabsTrigger value="signin">Sign In</TabsTrigger>
            <TabsTrigger value="signup" className="gap-1">
              <UserPlus className="h-3 w-3" />
              <span>Create</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="profiles" className="space-y-2.5 pt-2">
            <div className="space-y-1.5 max-h-56 overflow-y-auto">
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleSignOut()}
                className={cn(
                  'flex w-full items-center justify-between rounded-sm border px-3 py-2 text-left text-xs transition-colors cursor-pointer',
                  !activeProfile
                    ? 'border-accent bg-accent/10 font-medium text-foreground'
                    : 'border-border bg-surface-subtle/35 text-muted-foreground hover:text-foreground'
                )}
              >
                <div>
                  <p className="font-medium text-foreground">Guest Learner</p>
                  <p className="text-[11px] text-muted-foreground">
                    Anonymous cookie-backed workspace
                  </p>
                </div>
                {!activeProfile ? <Badge variant="success">Active</Badge> : null}
              </button>

              {profiles.map((p) => {
                const isActive = p.id === activeProfile?.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      if (!isActive) {
                        setLoginUser(p.username);
                        setLoginPassword('');
                        setStatus(null);
                        setActiveTab('signin');
                      }
                    }}
                    className={cn(
                      'flex w-full items-center justify-between rounded-sm border px-3 py-2 text-left text-xs transition-colors cursor-pointer',
                      isActive
                        ? 'border-accent bg-accent/10 font-medium text-foreground'
                        : 'border-border bg-surface-subtle/35 text-muted-foreground hover:text-foreground'
                    )}
                  >
                    <div>
                      <p className="font-medium text-foreground">
                        {p.displayName}
                      </p>
                      <p className="font-mono text-[11px] text-muted-foreground">
                        @{p.username}
                      </p>
                    </div>
                    {isActive ? (
                      <Badge variant="success">Active</Badge>
                    ) : (
                      <span className="text-[10px] text-muted-foreground">
                        Sign in →
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {activeProfile ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={busy}
                onClick={() => void handleSignOut()}
                className="w-full"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out to Guest Mode</span>
              </Button>
            ) : null}
          </TabsContent>

          <TabsContent value="signin" className="pt-2">
            <form onSubmit={(e) => void handleSignIn(e)} className="space-y-3">
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-muted-foreground">
                  Username
                </label>
                <Input
                  value={loginUser}
                  onChange={(e) => setLoginUser(e.target.value)}
                  placeholder="ada_dev"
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
                  required
                />
              </div>
              <Button type="submit" size="sm" disabled={busy} className="w-full">
                {busy ? 'Verifying…' : 'Sign In & Load Profile'}
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="signup" className="pt-2">
            <form onSubmit={(e) => void handleRegister(e)} className="space-y-3">
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-muted-foreground">
                  Username
                </label>
                <Input
                  value={regUsername}
                  onChange={(e) => setRegUsername(e.target.value)}
                  placeholder="ada_dev"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-muted-foreground">
                  Display Name
                </label>
                <Input
                  value={regDisplayName}
                  onChange={(e) => setRegDisplayName(e.target.value)}
                  placeholder="Ada Lovelace"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-muted-foreground">
                  Password (min 6 characters)
                </label>
                <Input
                  type="password"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  required
                />
              </div>
              {!activeProfile ? (
                <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
                  <input
                    type="checkbox"
                    checked={migrateAnon}
                    onChange={(e) => setMigrateAnon(e.target.checked)}
                    className="rounded border-border accent-accent"
                  />
                  <span>Copy current Guest progress into this new profile</span>
                </label>
              ) : null}
              <label className="flex items-start gap-2 text-xs text-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={adultConfirmed}
                  onChange={(e) => setAdultConfirmed(e.target.checked)}
                  required
                  className="mt-0.5 rounded border-border accent-accent"
                />
                <span>
                  I confirm I am 18 years of age or older and have read the{' '}
                  <Link href="/privacy-policy" className="text-accent underline">
                    Privacy Notice &amp; Policy
                  </Link>{' '}
                  and{' '}
                  <Link href="/terms" className="text-accent underline">
                    Terms
                  </Link>
                  .
                </span>
              </label>
              <label className="flex items-start gap-2 text-xs text-muted-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={optionalUpdates}
                  onChange={(e) => setOptionalUpdates(e.target.checked)}
                  className="mt-0.5 rounded border-border accent-accent"
                />
                <span>
                  (Optional) Record consent for future curriculum update notices
                </span>
              </label>
              <Button type="submit" size="sm" disabled={busy} className="w-full">
                {busy ? 'Creating…' : 'Create Profile'}
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
