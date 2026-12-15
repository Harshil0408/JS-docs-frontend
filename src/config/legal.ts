export const LEGAL_CONFIG = {
  productName: 'Mastery Lab',
  jurisdiction: 'India (Initial Jurisdiction)',
  operatorEntity:
    process.env.NEXT_PUBLIC_OPERATOR_ENTITY ||
    '[OWNER CONFIGURATION REQUIRED: Legal Entity / Individual Operator Name]',
  registeredLocation:
    process.env.NEXT_PUBLIC_OPERATOR_LOCATION ||
    '[OWNER CONFIGURATION REQUIRED: Full Registered Address, City, State, India]',
  privacyGrievanceContactName:
    process.env.NEXT_PUBLIC_GRIEVANCE_CONTACT_NAME ||
    '[OWNER CONFIGURATION REQUIRED: Authorized Grievance Contact Name]',
  privacyGrievanceEmail:
    process.env.NEXT_PUBLIC_GRIEVANCE_EMAIL ||
    '[OWNER CONFIGURATION REQUIRED: Privacy / Grievance Email]',
  supportEmail:
    process.env.NEXT_PUBLIC_SUPPORT_EMAIL ||
    '[OWNER CONFIGURATION REQUIRED: General Support Email]',
  noticeVersion: '2026-12-06-v1',
  termsVersion: '2026-12-06-v1',
  cookiePolicyVersion: '2026-12-06-v1',
  minimumAgeYears: 18,
  legalReviewStatus:
    'PRE-LAUNCH DRAFT — Owner business details and qualified Indian legal review are required before commercial public launch.',
  grievanceAckTargetNote:
    '[OWNER / LEGAL COUNSEL CONFIRMATION REQUIRED: Final internal response & disposal timeline per applicable DPDP Rules once in force]',
} as const;

export function hasConfiguredOwnerContact(): boolean {
  return (
    Boolean(process.env.NEXT_PUBLIC_OPERATOR_ENTITY) &&
    Boolean(process.env.NEXT_PUBLIC_GRIEVANCE_EMAIL)
  );
}

/**
 * Returns only real, configured legal metadata values for public UI surfaces
 * such as the footer. Unset environment variables resolve to null so internal
 * configuration placeholders are never rendered to visitors.
 */
export function getConfiguredFooterLegalFields(): {
  operatorEntity: string | null;
  grievanceContactName: string | null;
  grievanceEmail: string | null;
  supportEmail: string | null;
} {
  return {
    operatorEntity: process.env.NEXT_PUBLIC_OPERATOR_ENTITY?.trim() || null,
    grievanceContactName:
      process.env.NEXT_PUBLIC_GRIEVANCE_CONTACT_NAME?.trim() || null,
    grievanceEmail: process.env.NEXT_PUBLIC_GRIEVANCE_EMAIL?.trim() || null,
    supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL?.trim() || null,
  };
}

/**
 * Phased enforcement status anchored to Government of India / MeitY Gazette notifications
 * (G.S.R. 843(E) & G.S.R. 846(E), notified 13 November 2025).
 * Future commencement dates remain subject to subsequent official Government notifications.
 */
export const DPDP_COMMENCEMENT_PHASES = [
  {
    phase: 'Phase 1 — In Force (13 November 2025)',
    scope:
      'DPDP Act ss. 1(2), 2, 18–26, 35, 38–43, 44(1)&(3); DPDP Rules 1, 2, 17–21 — definitions and establishment/powers of the Data Protection Board of India.',
  },
  {
    phase: 'Phase 2 — In Force (13 November 2026)',
    scope:
      'DPDP Act s. 6(9), s. 27(1)(d); DPDP Rule 4 — Consent Manager registration framework and obligations.',
  },
  {
    phase: 'Phase 3 — Scheduled (13 May 2027 unless amended)',
    scope:
      'DPDP Act ss. 3–5, 6(1)–(8)&(10), 7–17, remaining s. 27, 28–34, 36–37, 44(2); DPDP Rules 3, 5–16, 22, 23 — notice, consent mechanics, security safeguards, breach reporting, children’s data safeguards, and Data Principal rights.',
  },
] as const;

export interface ConsentPurposeMetadata {
  id: 'optional_product_updates' | 'optional_curriculum_research';
  title: string;
  description: string;
  requiredForCoreService: false;
}

export const OPTIONAL_CONSENT_PURPOSES: ConsentPurposeMetadata[] = [
  {
    id: 'optional_product_updates',
    title: 'Optional curriculum updates & release notices',
    description:
      'Record your preference if you want future module announcements when messaging channels are configured. Account creation and learning features never require this.',
    requiredForCoreService: false,
  },
  {
    id: 'optional_curriculum_research',
    title: 'Optional de-identified curriculum improvement feedback',
    description:
      'Allow future aggregated, non-identifying analysis of topic difficulty feedback to refine explanations. You may withdraw consent anytime.',
    requiredForCoreService: false,
  },
];
