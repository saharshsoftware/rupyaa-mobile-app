import { API_ENDPOINTS } from '@/src/config/api';
import { RATING_CONFIG } from '@/src/config/rating';
import { apiClient } from '@/src/services/api/apiClient';
import type { ApiResponse } from '@/src/types/api';
import type {
  ShouldShowCustomerRatingResult,
  SubmitCustomerRatingParams,
  SubmitCustomerRatingResult,
} from '@/src/types/rating';
import { getApiErrorDisplayMessage } from '@/src/utils/common-helper';

const ELIGIBILITY_DEDUPE_MS = 1000;
const HTTP_BAD_REQUEST = 400;
const HTTP_FORBIDDEN = 403;
const HTTP_CONFLICT = 409;

const GENERIC_STATUS_MESSAGES = new Set([
  'Bad Request',
  'Forbidden',
  'Conflict',
  'Unauthorized',
  'Request failed',
]);

const REMARK_REQUIRED_MESSAGE = 'Please add a remark for this rating.';
const NOT_ELIGIBLE_MESSAGE = 'Rating is not available right now.';
const ALREADY_RATED_MESSAGE = 'You have already submitted a rating.';
const SUBMIT_FAILED_MESSAGE = 'Could not submit your rating. Please try again.';
const INVALID_RATING_MESSAGE = 'Please choose a rating between 1 and 5.';

type CachedEligibility = {
  readonly value: boolean;
  readonly cachedAtMs: number;
};

type RatingRequestBody = {
  readonly rating: number;
  readonly remark?: string;
};

let cachedEligibility: CachedEligibility | null = null;
let eligibilityRequest: Promise<boolean> | null = null;

function readShouldShowRating(data: unknown): boolean {
  if (!data || typeof data !== 'object') {
    return false;
  }
  return (data as ShouldShowCustomerRatingResult).shouldShowRating === true;
}

function rememberEligibility(value: boolean): void {
  cachedEligibility = { value, cachedAtMs: Date.now() };
}

function buildRatingBody(params: SubmitCustomerRatingParams): RatingRequestBody | null {
  const { rating } = params;
  if (!Number.isInteger(rating) || rating < RATING_CONFIG.minRating || rating > RATING_CONFIG.maxRating) {
    return null;
  }
  if (rating >= RATING_CONFIG.highRatingMin) {
    return { rating };
  }
  const remark = params.remark?.trim() ?? '';
  if (remark.length === 0) {
    return null;
  }
  return { rating, remark };
}

function resolveSubmitErrorMessage(response: Extract<ApiResponse<SubmitCustomerRatingResult>, { success: false }>): string {
  const displayMessage = getApiErrorDisplayMessage(response.error).trim();
  if (displayMessage.length > 0 && !GENERIC_STATUS_MESSAGES.has(displayMessage)) {
    return displayMessage;
  }
  switch (response.status) {
    case HTTP_BAD_REQUEST:
      return REMARK_REQUIRED_MESSAGE;
    case HTTP_FORBIDDEN:
      return NOT_ELIGIBLE_MESSAGE;
    case HTTP_CONFLICT:
      return ALREADY_RATED_MESSAGE;
    default:
      return SUBMIT_FAILED_MESSAGE;
  }
}

async function requestShouldShowCustomerRating(): Promise<boolean> {
  const response = await apiClient.withoutApiVersion.get<ShouldShowCustomerRatingResult>(
    API_ENDPOINTS.customerFeedback.shouldShowRating,
  );
  const shouldShowRating = response.success && readShouldShowRating(response.data);
  rememberEligibility(shouldShowRating);
  return shouldShowRating;
}

/**
 * Asks the backend whether a rating prompt is allowed.
 * The GET records the prompt, so callers in the same moment share one request.
 * These routes sit on the API host root, not under /api/v1.
 */
export async function loadShouldShowCustomerRating(): Promise<boolean> {
  const now = Date.now();
  if (cachedEligibility && now - cachedEligibility.cachedAtMs < ELIGIBILITY_DEDUPE_MS) {
    return cachedEligibility.value;
  }
  if (eligibilityRequest) {
    return eligibilityRequest;
  }
  eligibilityRequest = requestShouldShowCustomerRating().finally(() => {
    eligibilityRequest = null;
  });
  return eligibilityRequest;
}

/**
 * Submits the star rating. Ratings of 1–3 include a remark; 4–5 do not.
 */
export async function submitCustomerRating(
  params: SubmitCustomerRatingParams,
): Promise<ApiResponse<SubmitCustomerRatingResult>> {
  const body = buildRatingBody(params);
  if (!body) {
    const requiresRemark = params.rating < RATING_CONFIG.highRatingMin;
    return {
      success: false,
      error: {
        message: requiresRemark ? REMARK_REQUIRED_MESSAGE : INVALID_RATING_MESSAGE,
      },
    };
  }
  const response = await apiClient.withoutApiVersion.post<SubmitCustomerRatingResult>(
    API_ENDPOINTS.customerFeedback.submitRating,
    body,
  );
  if (!response.success) {
    return {
      success: false,
      error: { message: resolveSubmitErrorMessage(response) },
      status: response.status,
    };
  }
  rememberEligibility(false);
  return { success: true, data: { success: true }, status: response.status };
}
