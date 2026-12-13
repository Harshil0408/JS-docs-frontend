import 'server-only';

import crypto from 'node:crypto';
import { LEGAL_CONFIG } from '@/config/legal';
import { fileProgressRepository } from '@/server/repositories/file-progress.repository';
import {
  getReadOnlyServerSession,
  signOutToAnonymousSession,
} from '@/server/services/auth.service';
import type {
  ConsentPurposeId,
  ConsentRecord,
  OwnerPrivacyFileData,
  PrivacyRequestEntry,
  PrivacyRequestType,
  PublicInquiryRecord,
} from '@/types/privacy';
import type { LearningState, ServerPublicProfile } from '@/types/progress';

export interface PrivacyPortalSnapshot {
  authenticated: boolean;
  hasSessionCookie: boolean;
  profile: ServerPublicProfile | null;
  privacyRecord: OwnerPrivacyFileData;
}

export async function getPrivacyPortalSnapshotForSession(): Promise<PrivacyPortalSnapshot> {
  const session = await getReadOnlyServerSession();
  if (!session.ownerId) {
    return {
      authenticated: false,
      hasSessionCookie: false,
      profile: null,
      privacyRecord: {
        ownerId: 'anonymous',
        adultConfirmedAt: null,
        noticeVersionAccepted: null,
        consents: {},
        requests: [],
      },
    };
  }

  const record = await fileProgressRepository.loadPrivacyRecord(session.ownerId);
  return {
    authenticated: session.isAuthenticated,
    hasSessionCookie: true,
    profile: session.profile,
    privacyRecord: {
      ...record,
      ownerId: session.ownerId,
    },
  };
}

export async function initializePrivacyRecordOnRegistration(params: {
  ownerId: string;
  adultConfirmed: boolean;
  optionalConsents?: Partial<Record<ConsentPurposeId, boolean>>;
}): Promise<void> {
  const nowIso = new Date().toISOString();
  const consents: Record<string, ConsentRecord> = {};

  if (params.optionalConsents) {
    for (const [purpose, granted] of Object.entries(params.optionalConsents)) {
      if (typeof granted === 'boolean' && granted) {
        consents[purpose] = {
          purpose: purpose as ConsentPurposeId,
          granted: true,
          noticeVersion: LEGAL_CONFIG.noticeVersion,
          updatedAt: nowIso,
        };
      }
    }
  }

  await fileProgressRepository.savePrivacyRecord({
    ownerId: params.ownerId,
    adultConfirmedAt: params.adultConfirmed ? nowIso : null,
    noticeVersionAccepted: LEGAL_CONFIG.noticeVersion,
    consents,
    requests: [],
  });
}

export async function updateConsentPreferenceForOwner(params: {
  ownerId: string;
  purpose: ConsentPurposeId;
  granted: boolean;
}): Promise<OwnerPrivacyFileData> {
  const current = await fileProgressRepository.loadPrivacyRecord(params.ownerId);
  const nowIso = new Date().toISOString();

  const nextConsents: Record<string, ConsentRecord> = {
    ...current.consents,
    [params.purpose]: {
      purpose: params.purpose,
      granted: params.granted,
      noticeVersion: LEGAL_CONFIG.noticeVersion,
      updatedAt: nowIso,
    },
  };

  let nextRequests = current.requests;
  if (!params.granted) {
    const withdrawalEntry: PrivacyRequestEntry = {
      id: `req_${crypto.randomBytes(5).toString('hex')}`,
      ownerId: params.ownerId,
      type: 'consent_withdrawal',
      status: 'completed',
      subject: `Consent withdrawn: ${params.purpose}`,
      details:
        'User withdrew optional consent via Privacy Rights portal; future consent-dependent processing halted.',
      createdAt: nowIso,
      updatedAt: nowIso,
      resolutionNote: `Withdrawn immediately at ${nowIso}.`,
    };
    nextRequests = [withdrawalEntry, ...current.requests].slice(0, 50);
  }

  const nextRecord: OwnerPrivacyFileData = {
    ...current,
    ownerId: params.ownerId,
    consents: nextConsents,
    requests: nextRequests,
  };
  await fileProgressRepository.savePrivacyRecord(nextRecord);
  return nextRecord;
}

export async function submitPrivacyRequestForAuthenticatedUser(params: {
  ownerId: string;
  isAuthenticated: boolean;
  type: PrivacyRequestType;
  subject: string;
  details: string;
  correctedDisplayName?: string;
}): Promise<
  | { ok: true; entry: PrivacyRequestEntry; updatedProfile?: ServerPublicProfile }
  | { ok: false; status: number; error: string }
> {
  if (!params.isAuthenticated) {
    return {
      ok: false,
      status: 401,
      error:
        'Please sign in with your account before submitting account-scoped privacy rights requests.',
    };
  }

  const nowIso = new Date().toISOString();
  const current = await fileProgressRepository.loadPrivacyRecord(params.ownerId);

  let status: PrivacyRequestEntry['status'] = 'acknowledged';
  let resolutionNote = `Request acknowledged under internal ID cleanly. Owner review contact: ${LEGAL_CONFIG.privacyGrievanceEmail}`;
  let updatedProfile: ServerPublicProfile | undefined;

  if (params.type === 'correction') {
    const cleanName = params.correctedDisplayName?.trim() ?? '';
    if (cleanName.length < 1 || cleanName.length > 60) {
      return {
        ok: false,
        status: 400,
        error: 'Provide a valid corrected display name (1–60 characters).',
      };
    }

    const profiles = await fileProgressRepository.loadProfiles();
    const match = profiles.find((p) => p.id === params.ownerId);
    if (!match) {
      return { ok: false, status: 404, error: 'Profile record not found.' };
    }

    const nextProfiles = profiles.map((p) =>
      p.id === params.ownerId ? { ...p, displayName: cleanName } : p
    );
    await fileProgressRepository.saveProfiles(nextProfiles);
    updatedProfile = {
      id: match.id,
      username: match.username,
      displayName: cleanName,
      createdAt: match.createdAt,
    };
    status = 'completed';
    resolutionNote = `Display name updated immediately on profile @${match.username} at ${nowIso}.`;
  } else if (params.type === 'access') {
    status = 'completed';
    resolutionNote =
      'Access request logged. Download your structured JSON package anytime using the Data Export button above.';
  } else if (params.type === 'erasure') {
    status = 'pending_owner_review';
    resolutionNote =
      'Use Immediate Account & Data Deletion below for instant self-service erasure, or await owner follow-up.';
  } else if (params.type === 'grievance') {
    status = 'acknowledged';
    resolutionNote = `Grievance recorded for authorized contact review (${LEGAL_CONFIG.privacyGrievanceContactName}).`;
  }

  const entry: PrivacyRequestEntry = {
    id: `prq_${crypto.randomBytes(6).toString('hex')}`,
    ownerId: params.ownerId,
    type: params.type,
    status,
    subject: params.subject.trim(),
    details: params.details.trim(),
    createdAt: nowIso,
    updatedAt: nowIso,
    resolutionNote,
  };

  await fileProgressRepository.savePrivacyRecord({
    ...current,
    ownerId: params.ownerId,
    requests: [entry, ...current.requests].slice(0, 50),
  });

  return { ok: true, entry, updatedProfile };
}

export interface AuthenticatedDataExportPayload {
  exportedAt: string;
  noticeVersion: string;
  profile: ServerPublicProfile;
  learningState: LearningState;
  privacyRecord: OwnerPrivacyFileData;
}

export async function exportAuthenticatedPersonalData(): Promise<
  | { ok: true; payload: AuthenticatedDataExportPayload }
  | { ok: false; status: number; error: string }
> {
  const session = await getReadOnlyServerSession();
  if (!session.isAuthenticated || !session.ownerId || !session.profile) {
    return {
      ok: false,
      status: 401,
      error: 'Authentication required to export personal account data.',
    };
  }

  const [learningState, privacyRecord] = await Promise.all([
    fileProgressRepository.loadProgress(session.ownerId),
    fileProgressRepository.loadPrivacyRecord(session.ownerId),
  ]);

  return {
    ok: true,
    payload: {
      exportedAt: new Date().toISOString(),
      noticeVersion: LEGAL_CONFIG.noticeVersion,
      profile: session.profile,
      learningState,
      privacyRecord,
    },
  };
}

export async function deleteAuthenticatedAccountCompletely(params: {
  confirmationText: string;
  rotateCookie?: boolean;
}): Promise<
  | { ok: true; receiptId: string; removedSessionCount: number }
  | { ok: false; status: number; error: string }
> {
  const session = await getReadOnlyServerSession();
  if (!session.isAuthenticated || !session.ownerId || !session.profile) {
    return {
      ok: false,
      status: 401,
      error: 'Authentication required to delete an account.',
    };
  }

  const trimmed = params.confirmationText.trim();
  if (trimmed !== 'DELETE' && trimmed !== session.profile.username) {
    return {
      ok: false,
      status: 400,
      error: `Type "DELETE" or your username (${session.profile.username}) to confirm permanent erasure.`,
    };
  }

  const ownerId = session.ownerId;
  const profiles = await fileProgressRepository.loadProfiles();
  const remainingProfiles = profiles.filter((p) => p.id !== ownerId);
  await fileProgressRepository.saveProfiles(remainingProfiles);

  const [, removedSessionCount] = await Promise.all([
    fileProgressRepository.deleteProgress(ownerId),
    fileProgressRepository.deletePracticeSessionsForOwner(ownerId),
    fileProgressRepository.deletePrivacyRecord(ownerId),
    fileProgressRepository.revokeAllSessionsForUser(ownerId),
    fileProgressRepository.deleteOAuthAccountsForUser(ownerId),
  ]);

  const receiptId = `del_${crypto.randomBytes(6).toString('hex')}`;
  const ownerDigest = crypto
    .createHash('sha256')
    .update(`${ownerId}:${receiptId}`)
    .digest('hex')
    .slice(0, 24);

  await fileProgressRepository.appendDeletionReceipt({
    receiptId,
    ownerDigest,
    deletedAt: new Date().toISOString(),
    removedSessionCount,
  });

  if (params.rotateCookie !== false) {
    await signOutToAnonymousSession();
  }

  return {
    ok: true,
    receiptId,
    removedSessionCount,
  };
}

export async function submitPublicInquiry(params: {
  category: PublicInquiryRecord['category'];
  replyHandle: string;
  subject: string;
  message: string;
  noticeAcknowledged: true;
}): Promise<PublicInquiryRecord> {
  const record: PublicInquiryRecord = {
    id: `inq_${crypto.randomBytes(6).toString('hex')}`,
    category: params.category,
    replyHandle: params.replyHandle.trim(),
    subject: params.subject.trim(),
    message: params.message.trim(),
    noticeAcknowledged: true,
    createdAt: new Date().toISOString(),
    status: params.category === 'privacy' || params.category === 'grievance' ? 'acknowledged' : 'received',
  };
  await fileProgressRepository.savePublicInquiry(record);
  return record;
}
