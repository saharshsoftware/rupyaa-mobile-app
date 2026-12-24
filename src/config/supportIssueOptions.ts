/** Customer-facing support issue names shown in the Need Help dropdown, in display order. */
export const ALLOWED_SUPPORT_ISSUE_NAMES = [
  'Send NOC',
  'Refund Request',
  'Paid but Showing Overdue',
  'Waiver/Settlement',
  'Reporting not done in Bureau / CIC Reporting',
  'Account to be closed',
  'Error Screen (Tech issues)',
  'OTP Not coming',
  'Bank Statement Upload Issue',
  'Offer Change Request',
  'Bank Details Change',
  'Nach Cancellation',
  'Multiple Enach/Esign',
  'Mentioning Delay in disbursal',
  'Others',
] as const;

export type AllowedSupportIssueName = (typeof ALLOWED_SUPPORT_ISSUE_NAMES)[number];

/** Prefill category when Need Help is opened from the loan journey. */
export const LOAN_JOURNEY_SUPPORT_ISSUE_NAME: AllowedSupportIssueName =
  'Error Screen (Tech issues)';
