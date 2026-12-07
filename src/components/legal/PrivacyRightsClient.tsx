'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  Download,
  FileText,
  Send,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import {
  deleteAccountAction,
  exportPersonalDataAction,
  submitPrivacyRequestAction,
  updateConsentPreferenceAction,
} from '@/app/actions/privacy.actions';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { OPTIONAL_CONSENT_PURPOSES } from '@/config/legal';
import { resetLearningStorage } from '@/lib/storage/learning-storage';
import { useLearningStore } from '@/stores/useLearningStore';
import type {
  OwnerPrivacyFileData,
  PrivacyRequestEntry,
  PrivacyRequestType,
} from '@/types/privacy';
import type { ServerPublicProfile } from '@/types/progress';
import { cn } from '@/lib/utils/cn';

interface PrivacyRightsClientProps {
  initialProfile: ServerPublicProfile | null;
  initialPrivacyRecord: OwnerPrivacyFileData;
}

export function PrivacyRightsClient({
  initialProfile,
  initialPrivacyRecord,
}: PrivacyRightsClientProps) {
  const router = useRouter();
  const hydrateFromServerPayload = useLearningStore(
    (s) => s.hydrateFromServerPayload
  );
  const resetProgress = useLearningStore((s) => s.resetProgress);

  const [profile, setProfile] = useState<ServerPublicProfile | null>(
    initialProfile
  );
  const [record, setRecord] = useState<OwnerPrivacyFileData>(
    initialPrivacyRecord
  );

  // Request Form State
  const [reqType, setReqType] = useState<PrivacyRequestType>('access');
  const [reqSubject, setReqSubject] = useState('');
  const [reqDetails, setReqDetails] = useState('');
  const [correctedDisplayName, setCorrectedDisplayName] = useState(
    initialProfile?.displayName ?? ''
  );

  // Deletion State
  const [confirmDeleteText, setConfirmDeleteText] = useState('');
  const [deletedReceipt, setDeletedReceipt] = useState<string | null>(null);

  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [statusBanner, setStatusBanner] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);

  const handleToggleConsent = async (purposeId: 'optional_product_updates' | 'optional_curriculum_research', nextGranted: boolean) => {
    setBusyAction(`consent:${purposeId}`);
    setStatusBanner(null);

    const res = await updateConsentPreferenceAction({
      purpose: purposeId,
      granted: nextGranted,
    });

    setBusyAction(null);
    if (!res.ok) {
      setStatusBanner({ type: 'err', text: res.error });
      return;
    }

    setRecord(res.record);
    setStatusBanner({
      type: 'ok',
      text: nextGranted
        ? `Optional consent recorded for ${purposeId}.`
        : `Consent withdrawn immediately for ${purposeId}.`,
    });
  };

  const handleExportData = async () => {
    setBusyAction('export');
    setStatusBanner(null);
    const res = await exportPersonalDataAction();
    setBusyAction(null);

    if (!res.ok) {
      setStatusBanner({ type: 'err', text: res.error });
      return;
    }

    const blob = new Blob([JSON.stringify(res.payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fml-personal-data-${profile?.username ?? 'account'}-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusBanner({
      type: 'ok',
      text: 'Personal data JSON package exported cleanly.',
    });
  };

  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyAction('request');
    setStatusBanner(null);

    const res = await submitPrivacyRequestAction({
      type: reqType,
      subject: reqSubject,
      details: reqDetails,
      correctedDisplayName:
        reqType === 'correction' ? correctedDisplayName : undefined,
    });

    setBusyAction(null);
    if (!res.ok) {
      setStatusBanner({ type: 'err', text: res.error });
      return;
    }

    setRecord((prev) => ({
      ...prev,
      requests: [res.entry, ...prev.requests],
    }));
    if (res.updatedProfile) {
      setProfile(res.updatedProfile);
    }
    setReqSubject('');
    setReqDetails('');
    setStatusBanner({
      type: 'ok',
      text: `Request ${res.entry.id} saved (${res.entry.status}).`,
    });
    router.refresh();
  };

  const handleDeleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyAction('delete');
    setStatusBanner(null);

    const res = await deleteAccountAction({
      confirmationText: confirmDeleteText,
    });

    if (!res.ok) {
      setBusyAction(null);
      setStatusBanner({ type: 'err', text: res.error });
      return;
    }

    // Also wipe browser-local IndexedDB/localStorage copies cleanly
    if (profile?.id) {
      await resetLearningStorage(profile.id);
    }
    await resetLearningStorage('guest');
    await resetProgress();
    hydrateFromServerPayload({
      state: useLearningStore.getState(),
      activeProfileId: 'guest',
      profile: null,
      profiles: [],
    });

    setBusyAction(null);
    setProfile(null);
    setConfirmDeleteText('');
    setDeletedReceipt(res.receiptId);
    setStatusBanner({
      type: 'ok',
      text: `Account and ${res.removedSessionCount} linked quiz session file(s) permanently deleted. Receipt ID: ${res.receiptId}`,
    });
    router.refresh();
  };

  return (
    <div className="space-y-6">
      {statusBanner ? (
        <div
          role="status"
          className={cn(
            'rounded-md border p-3 text-xs',
            statusBanner.type === 'ok'
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
              : 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300'
          )}
        >
          {statusBanner.text}
        </div>
      ) : null}

      {deletedReceipt ? (
        <div className="rounded-md border border-emerald-500/40 bg-surface p-5 space-y-2 text-xs">
          <div className="flex items-center gap-2 font-semibold text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-4 w-4" />
            <span>Account Erasure Completed</span>
          </div>
          <p className="text-muted-foreground">
            Your server profile, saved learning progress, practice session logs,
            privacy consent file, and browser IndexedDB cache have been deleted.
            Cryptographic non-PII erasure receipt:{' '}
            <code className="font-mono text-foreground">{deletedReceipt}</code>
          </p>
        </div>
      ) : null}

      {/* Account Status Card */}
      <section className="rounded-md border border-border bg-surface p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-foreground">
              Session Verification &amp; Data Access
            </h2>
            <p className="text-xs text-muted-foreground">
              {profile
                ? `Signed in as ${profile.displayName} (@${profile.username})`
                : 'Currently browsing without an authenticated registered account.'}
            </p>
          </div>
          <Badge variant={profile ? 'success' : 'outline'}>
            {profile ? 'Authenticated Account' : 'Guest / Unauthenticated'}
          </Badge>
        </div>

        {!profile ? (
          <div className="rounded-sm border border-border bg-surface-subtle/50 p-3.5 text-xs text-muted-foreground space-y-2">
            <p>
              Account data export, display name correction, tracked privacy
              requests, and permanent account deletion require authentication to
              protect against unauthorized access. If you are not signed in and
              wish to send a privacy or grievance notice, use our{' '}
              <Link href="/contact" className="text-accent underline">
                public Contact &amp; Grievance form
              </Link>
              .
            </p>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/login"
                className="inline-flex h-8 items-center rounded-md bg-accent px-3.5 text-xs font-semibold text-accent-foreground hover:opacity-90"
              >
                Sign In to Access Account Controls
              </Link>
              <Link
                href="/register"
                className="inline-flex h-8 items-center rounded-md border border-border bg-surface px-3.5 text-xs font-medium text-foreground hover:bg-surface-subtle"
              >
                Create Account
              </Link>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={busyAction === 'export'}
              onClick={() => void handleExportData()}
            >
              <Download className="h-3.5 w-3.5" />
              <span>
                {busyAction === 'export'
                  ? 'Preparing JSON…'
                  : 'Export Personal Data (JSON)'}
              </span>
            </Button>
            {record.adultConfirmedAt ? (
              <span className="font-mono text-[11px] text-muted-foreground">
                18+ verified at {record.adultConfirmedAt.slice(0, 10)} · Notice{' '}
                {record.noticeVersionAccepted ?? 'n/a'}
              </span>
            ) : null}
          </div>
        )}
      </section>

      {/* Consent Management */}
      <section className="rounded-md border border-border bg-surface p-5 space-y-3">
        <div>
          <h2 className="text-sm font-semibold text-foreground">
            Consent Preferences &amp; Instant Withdrawal
          </h2>
          <p className="text-xs text-muted-foreground">
            Core authentication and progress storage operate strictly for the
            workspace service you request. Optional preferences below are off by
            default and can be granted or withdrawn immediately.
          </p>
        </div>

        <div className="space-y-2.5">
          {OPTIONAL_CONSENT_PURPOSES.map((item) => {
            const existing = record.consents[item.id];
            const isGranted = Boolean(existing?.granted);
            const isBusy = busyAction === `consent:${item.id}`;
            return (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-3 rounded-sm border border-border bg-surface-subtle/40 p-3.5 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-foreground">
                      {item.title}
                    </span>
                    <Badge variant={isGranted ? 'success' : 'outline'}>
                      {isGranted ? 'Consented' : 'Not Consented'}
                    </Badge>
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    {item.description}
                  </p>
                  {existing ? (
                    <p className="font-mono text-[10px] text-muted-foreground">
                      Updated {existing.updatedAt} · Notice{' '}
                      {existing.noticeVersion}
                    </p>
                  ) : null}
                </div>

                <div className="flex shrink-0 gap-2">
                  {isGranted ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={isBusy}
                      onClick={() => void handleToggleConsent(item.id, false)}
                    >
                      Withdraw Consent
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      size="sm"
                      disabled={isBusy}
                      onClick={() => void handleToggleConsent(item.id, true)}
                    >
                      Grant Optional Consent
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Authenticated Data Principal Request + Grievance Portal */}
      {profile ? (
        <>
          <section className="rounded-md border border-border bg-surface p-5 space-y-4">
            <div>
              <h2 className="text-sm font-semibold text-foreground">
                Submit a Rights Request or Privacy Grievance
              </h2>
              <p className="text-xs text-muted-foreground">
                Display-name corrections apply immediately; access, erasure, and
                grievance submissions are logged server-side under your account
                with tracking IDs.
              </p>
            </div>

            <form
              onSubmit={(e) => void handleSubmitRequest(e)}
              className="space-y-3"
            >
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <label
                    htmlFor="prq-type"
                    className="text-xs font-medium text-foreground"
                  >
                    Request Type
                  </label>
                  <select
                    id="prq-type"
                    value={reqType}
                    onChange={(e) =>
                      setReqType(e.target.value as PrivacyRequestType)
                    }
                    className="h-9 w-full rounded-md border border-border bg-surface px-2.5 text-xs text-foreground"
                  >
                    <option value="access">
                      Request Summary of Stored Data (Access)
                    </option>
                    <option value="correction">
                      Update / Correct Account Display Name
                    </option>
                    <option value="grievance">
                      Submit Privacy Grievance / Redressal Complaint
                    </option>
                    <option value="erasure">
                      Manual Erasure Escalation Request
                    </option>
                  </select>
                </div>

                {reqType === 'correction' ? (
                  <div className="space-y-1">
                    <label
                      htmlFor="prq-display-name"
                      className="text-xs font-medium text-foreground"
                    >
                      Corrected Display Name
                    </label>
                    <Input
                      id="prq-display-name"
                      value={correctedDisplayName}
                      onChange={(e) => setCorrectedDisplayName(e.target.value)}
                      required
                    />
                  </div>
                ) : (
                  <div className="space-y-1">
                    <label
                      htmlFor="prq-subject"
                      className="text-xs font-medium text-foreground"
                    >
                      Subject
                    </label>
                    <Input
                      id="prq-subject"
                      value={reqSubject}
                      onChange={(e) => setReqSubject(e.target.value)}
                      placeholder="Short summary of your request"
                      required
                    />
                  </div>
                )}
              </div>

              {reqType === 'correction' ? (
                <div className="space-y-1">
                  <label
                    htmlFor="prq-subject-corr"
                    className="text-xs font-medium text-foreground"
                  >
                    Subject
                  </label>
                  <Input
                    id="prq-subject-corr"
                    value={reqSubject}
                    onChange={(e) => setReqSubject(e.target.value)}
                    placeholder="Display name correction"
                    required
                  />
                </div>
              ) : null}

              <div className="space-y-1">
                <label
                  htmlFor="prq-details"
                  className="text-xs font-medium text-foreground"
                >
                  Details
                </label>
                <textarea
                  id="prq-details"
                  rows={3}
                  value={reqDetails}
                  onChange={(e) => setReqDetails(e.target.value)}
                  placeholder="Describe what information or resolution you are requesting..."
                  required
                  className="w-full rounded-md border border-border bg-surface px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent"
                />
              </div>

              <Button
                type="submit"
                size="sm"
                disabled={busyAction === 'request'}
              >
                <Send className="h-3.5 w-3.5" />
                <span>
                  {busyAction === 'request'
                    ? 'Recording…'
                    : 'Submit Tracked Request'}
                </span>
              </Button>
            </form>

            {record.requests.length > 0 ? (
              <div className="space-y-2 border-t border-border pt-4">
                <h3 className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                  <FileText className="h-3.5 w-3.5 text-accent" />
                  <span>Your Logged Requests ({record.requests.length})</span>
                </h3>
                <ul className="space-y-2">
                  {record.requests.map((item: PrivacyRequestEntry) => (
                    <li
                      key={item.id}
                      className="rounded-sm border border-border bg-surface-subtle/35 p-3 text-xs space-y-1"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-foreground">
                          {item.subject}{' '}
                          <span className="font-mono text-[10px] text-muted-foreground">
                            ({item.id})
                          </span>
                        </span>
                        <Badge variant="outline" className="capitalize text-[10px]">
                          {item.status.replace(/_/g, ' ')}
                        </Badge>
                      </div>
                      <p className="text-[11px] text-muted-foreground">
                        {item.details}
                      </p>
                      <p className="font-mono text-[10px] text-muted-foreground">
                        {item.resolutionNote}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </section>

          {/* Immediate Self-Service Erasure */}
          <section className="rounded-md border border-rose-500/40 bg-rose-500/5 p-5 space-y-3">
            <div className="flex items-start gap-2 text-rose-700 dark:text-rose-300">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <div className="space-y-1">
                <h2 className="text-sm font-semibold">
                  Permanent Account &amp; Data Deletion
                </h2>
                <p className="text-xs leading-relaxed">
                  Deleting your account permanently removes your profile
                  credentials, saved topic mastery, practice quiz session files,
                  challenge submissions, consent records, and local browser
                  workspace cache. This action cannot be undone; only a
                  non-personal deletion receipt digest is kept on file.
                </p>
              </div>
            </div>

            <form
              onSubmit={(e) => void handleDeleteAccount(e)}
              className="flex flex-col gap-2 sm:flex-row sm:items-center"
            >
              <Input
                value={confirmDeleteText}
                onChange={(e) => setConfirmDeleteText(e.target.value)}
                placeholder={`Type DELETE or ${profile.username} to confirm`}
                aria-label="Account deletion confirmation phrase"
                required
                className="sm:max-w-xs bg-surface"
              />
              <Button
                type="submit"
                variant="destructive"
                size="sm"
                disabled={busyAction === 'delete'}
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>
                  {busyAction === 'delete'
                    ? 'Deleting Account…'
                    : 'Permanently Delete My Account'}
                </span>
              </Button>
            </form>
          </section>
        </>
      ) : null}
    </div>
  );
}
