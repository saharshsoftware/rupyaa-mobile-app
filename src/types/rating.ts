export type RateUsThankYouVariant = 'store' | 'feedback';

export interface SubmitAppFeedbackParams {
  readonly rating: number;
  readonly feedback: string;
}

export interface SubmitAppFeedbackResult {
  readonly received: true;
}
