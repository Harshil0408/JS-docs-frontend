'use client';

import { useState, useSyncExternalStore } from 'react';
import { LogOut, UserCheck, UserPlus, Users } from 'lucide-react';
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
import {
  listPublicProfiles,
  registerLocalProfile,
  setActiveProfileId,
  signInLocalProfile,
  signOutToGuestProfile,
  type PublicProfile,
} from '@/lib/auth/profile-auth';
import { indexedDbProgressRepository } from '@/lib/storage/progress-repository';
import { useLearningStore } from '@/stores/useLearningStore';
import { cn } from '@/lib/utils/cn';

const NOOP_SUBSCRIBE = () => () => {};

export function ProfileAccountDialog() {
  const hydratedClient = useSyncExternalStore(
    NOOP_SUBSCRIBE,
    () => true,
    () => false
  );

  const activeProfileId = useLearningStore((s) => s.activeProfileId);
  const switchProfile = useLearningStore((s) => s.switchProfile);

  const [open, setOpen] = useState(false);
  const [profiles, setProfiles] = useState<PublicProfile[]>(() =>
    typeof window !== 'undefined' ? listPublicProfiles() : []
  );

  // Sign-In Form
  const [loginUser, setLoginUser] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Create Profile Form
  const [regUsername, setRegUsername] = useState('');
  const [regDisplayName, setRegDisplayName] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [migrateGuest, setMigrateGuest] = useState(true);

  const [status, setStatus] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);
  const [busy, setBusy] = useState(false);

  const activeProfile = hydratedClient
    ? profiles.find((p) => p.id === activeProfileId) ?? null
    : null;

  const refreshProfiles = () => {
    setProfiles(listPublicProfiles());
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setStatus(null);
    const res = await signInLocalProfile({
      username: loginUser,
      password: loginPassword,
    });
    if (!res.ok || !res.profile) {
      setBusy(false);
      setStatus({ type: 'err', text: res.error ?? 'Sign in failed.' });
      return;
    }

    await switchProfile(res.profile.id);
    refreshProfiles();
    setLoginPassword('');
    setBusy(false);
    setStatus({
      type: 'ok',
      text: `Signed in as ${res.profile.displayName}.`,
    });
    setOpen(false);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setStatus(null);

    const storeSnapshot = useLearningStore.getState();
    const res = await registerLocalProfile({
      username: regUsername,
      displayName: regDisplayName,
      password: regPassword,
    });
    if (!res.ok || !res.profile) {
      setBusy(false);
      setStatus({ type: 'err', text: res.error ?? 'Could not create profile.' });
      return;
    }

    if (migrateGuest && activeProfileId === 'guest') {
      await indexedDbProgressRepository.save(
        {
          version: 2,
          topicProgress: storeSnapshot.topicProgress,
          challengeAttempts: storeSnapshot.challengeAttempts,
          activeDays: storeSnapshot.activeDays,
          lastVisitedTopicId: storeSnapshot.lastVisitedTopicId,
          preferences: storeSnapshot.preferences,
          practiceSessions: storeSnapshot.practiceSessions,
          questionHistory: storeSnapshot.questionHistory,
          revisionSchedule: storeSnapshot.revisionSchedule,
          realWorldProgress: storeSnapshot.realWorldProgress,
        },
        res.profile.id
      );
    }

    await switchProfile(res.profile.id);
    refreshProfiles();
    setRegUsername('');
    setRegDisplayName('');
    setRegPassword('');
    setBusy(false);
    setOpen(false);
  };

  const handleSwitchGuest = async () => {
    signOutToGuestProfile();
    await switchProfile('guest');
    setStatus({ type: 'ok', text: 'Switched back to local Guest workspace.' });
    setOpen(false);
  };

  const handleDirectProfileSwitch = async (profileId: string) => {
    setActiveProfileId(profileId);
    await switchProfile(profileId);
    refreshProfiles();
    setOpen(false);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) {
          refreshProfiles();
          setStatus(null);
        }
      }}
    >
      <DialogTrigger asChild>
        <button
          type="button"
          className="flex w-full items-center justify-between rounded-sm border border-border bg-surface-subtle/50 px-2.5 py-1.5 text-xs text-foreground transition-colors hover:border-accent/50 hover:bg-surface-subtle cursor-pointer"
          aria-label="Open local learner profile and account menu"
        >
          <span className="flex items-center gap-2 min-w-0">
            <UserCheck className="h-3.5 w-3.5 shrink-0 text-accent" />
            <span className="truncate font-medium">
              {activeProfile ? activeProfile.displayName : 'Guest Learner'}
            </span>
          </span>
          <Badge variant={activeProfile ? 'accent' : 'outline'} className="text-[9px]">
            {activeProfile ? `@${activeProfile.username}` : 'Local'}
          </Badge>
        </button>
      </DialogTrigger>

      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Learner Profiles (Local Isolated Storage)</DialogTitle>
          <DialogDescription>
            Each profile keeps isolated progress, practice history, revision schedules, and code solutions inside local IndexedDB. Passwords are salted &amp; hashed with Web Crypto PBKDF2 locally on this device.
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

        <Tabs defaultValue={profiles.length > 0 ? 'profiles' : 'signup'}>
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
                onClick={() => void handleSwitchGuest()}
                className={cn(
                  'flex w-full items-center justify-between rounded-sm border px-3 py-2 text-left text-xs transition-colors cursor-pointer',
                  activeProfileId === 'guest'
                    ? 'border-accent bg-accent/10 font-medium text-foreground'
                    : 'border-border bg-surface-subtle/35 text-muted-foreground hover:text-foreground'
                )}
              >
                <div>
                  <p className="font-medium text-foreground">Guest Learner</p>
                  <p className="text-[11px] text-muted-foreground">
                    Default anonymous local workspace
                  </p>
                </div>
                {activeProfileId === 'guest' ? (
                  <Badge variant="success">Active</Badge>
                ) : null}
              </button>

              {profiles.map((p) => {
                const isActive = p.id === activeProfileId;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => void handleDirectProfileSwitch(p.id)}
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
                    {isActive ? <Badge variant="success">Active</Badge> : null}
                  </button>
                );
              })}
            </div>

            {activeProfile ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => void handleSwitchGuest()}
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
              {activeProfileId === 'guest' ? (
                <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
                  <input
                    type="checkbox"
                    checked={migrateGuest}
                    onChange={(e) => setMigrateGuest(e.target.checked)}
                    className="rounded border-border accent-accent"
                  />
                  <span>Copy current Guest progress into this new profile</span>
                </label>
              ) : null}
              <Button type="submit" size="sm" disabled={busy} className="w-full">
                {busy ? 'Creating…' : 'Create Local Profile'}
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
