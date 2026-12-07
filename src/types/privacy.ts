import { z } from 'zod';

export const ConsentPurposeIdSchema = z.enum([
  'optional_product_updates',
  'optional_curriculum_research',
]);
export type ConsentPurposeId = z.infer<typeof ConsentPurposeIdSchema>;

export const ConsentRecordSchema = z.object({
  purpose: ConsentPurposeIdSchema,
  granted: z.boolean(),
  noticeVersion: z.string(),
  updatedAt: z.string(),
});
export type ConsentRecord = z.infer<typeof ConsentRecordSchema>;

export const PrivacyRequestTypeSchema = z.enum([
  'access',
  'correction',
  'erasure',
  'consent_withdrawal',
  'grievance',
]);
export type PrivacyRequestType = z.infer<typeof PrivacyRequestTypeSchema>;

export const PrivacyRequestStatusSchema = z.enum([
  'received',
  'acknowledged',
  'completed',
  'pending_owner_review',
]);
export type PrivacyRequestStatus = z.infer<typeof PrivacyRequestStatusSchema>;

export const PrivacyRequestEntrySchema = z.object({
  id: z.string(),
  ownerId: z.string(),
  type: PrivacyRequestTypeSchema,
  status: PrivacyRequestStatusSchema,
  subject: z.string(),
  details: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
  resolutionNote: z.string(),
});
export type PrivacyRequestEntry = z.infer<typeof PrivacyRequestEntrySchema>;

export const OwnerPrivacyFileSchema = z.object({
  ownerId: z.string(),
  adultConfirmedAt: z.string().nullable().default(null),
  noticeVersionAccepted: z.string().nullable().default(null),
  consents: z.record(z.string(), ConsentRecordSchema).default({}),
  requests: z.array(PrivacyRequestEntrySchema).default([]),
});
export type OwnerPrivacyFileData = z.infer<typeof OwnerPrivacyFileSchema>;

export const PublicInquirySchema = z.object({
  id: z.string(),
  category: z.enum(['general', 'privacy', 'grievance', 'bug']),
  replyHandle: z.string().max(160).optional().default(''),
  subject: z.string().min(3).max(160),
  message: z.string().min(10).max(2000),
  noticeAcknowledged: z.literal(true),
  createdAt: z.string(),
  status: z.enum(['received', 'acknowledged']),
});
export type PublicInquiryRecord = z.infer<typeof PublicInquirySchema>;
