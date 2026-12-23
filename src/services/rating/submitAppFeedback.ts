import { submitCustomerRating } from './customerRatingApi';
import type { ApiResponse } from '@/src/types/api';
import type { SubmitAppFeedbackParams, SubmitAppFeedbackResult } from '@/src/types/rating';

/**
 * Submits a low rating and the customer's remark.
 */
export async function submitAppFeedback(
  params: SubmitAppFeedbackParams,
): Promise<ApiResponse<SubmitAppFeedbackResult>> {
  const response = await submitCustomerRating({
    rating: params.rating,
    remark: params.feedback,
  });
  if (!response.success) {
    return response;
  }
  return { success: true, data: { received: true }, status: response.status };
}
