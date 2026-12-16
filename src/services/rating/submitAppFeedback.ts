import type { ApiResponse } from '@/src/types/api';
import type {
  SubmitAppFeedbackParams,
  SubmitAppFeedbackResult,
} from '@/src/types/rating';

/**
 * Records low-rating feedback for the current session.
 * No backend rating/feedback endpoint exists in this app yet, so the
 * submission succeeds locally after validating the payload.
 */
export async function submitAppFeedback(
  params: SubmitAppFeedbackParams
): Promise<ApiResponse<SubmitAppFeedbackResult>> {
  const trimmedFeedback = params.feedback.trim();
  if (params.rating < 1 || trimmedFeedback.length === 0) {
    return {
      success: false,
      error: { message: 'Please share a rating and feedback before submitting.' },
    };
  }
  return {
    success: true,
    data: { received: true },
  };
}
