export type RateUsThankYouVariant = 'store' | 'feedback';

export interface SubmitAppFeedbackParams {
  readonly rating: number;
  readonly feedback: string;
}

export interface SubmitAppFeedbackResult {
  readonly received: true;
}

export interface ShouldShowCustomerRatingResult {
  readonly shouldShowRating: boolean;
}

export interface SubmitCustomerRatingParams {
  readonly rating: number;
  readonly remark?: string;
}

export interface SubmitCustomerRatingResult {
  readonly success: true;
}
