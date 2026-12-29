import {
  ALLOWED_SUPPORT_ISSUE_NAMES,
  LOAN_JOURNEY_SUPPORT_ISSUE_NAME,
} from '@/src/config/supportIssueOptions';
import type { TicketCategory } from '@/src/types/support';

export interface SupportIssueDropdownOption {
  readonly label: string;
  readonly value: string;
}

function normalizeIssueName(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, ' ');
}

/**
 * Keeps only the approved support issues, in the configured display order.
 * Category ids still come from the API so ticket submit stays valid.
 */
export function filterAllowedSupportCategories(
  categories: readonly TicketCategory[],
): TicketCategory[] {
  const categoriesByName = new Map(
    categories.map((category) => [normalizeIssueName(category.name), category]),
  );
  return ALLOWED_SUPPORT_ISSUE_NAMES.flatMap((allowedName) => {
    const matchedCategory = categoriesByName.get(normalizeIssueName(allowedName));
    return matchedCategory == null ? [] : [matchedCategory];
  });
}

export function toSupportIssueDropdownOptions(
  categories: readonly TicketCategory[],
): SupportIssueDropdownOption[] {
  return filterAllowedSupportCategories(categories).map((category) => ({
    label: category.name,
    value: category._id,
  }));
}

export function findSupportIssueOptionByName(
  options: readonly SupportIssueDropdownOption[],
  issueName: string,
): SupportIssueDropdownOption | undefined {
  const normalizedIssueName = normalizeIssueName(issueName);
  return options.find((option) => normalizeIssueName(option.label) === normalizedIssueName);
}

export function findLoanJourneySupportIssueOption(
  options: readonly SupportIssueDropdownOption[],
): SupportIssueDropdownOption | undefined {
  return findSupportIssueOptionByName(options, LOAN_JOURNEY_SUPPORT_ISSUE_NAME);
}
