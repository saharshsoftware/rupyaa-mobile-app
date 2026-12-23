import React from 'react';
import { RateUsBottomSheet } from './RateUsBottomSheet';
import { RateUsThankYouModal } from './RateUsThankYouModal';
import type { UseRateUsFlowResult } from '@/src/hooks/useRateUsFlow';

export interface RateUsFlowHostProps {
  flow: UseRateUsFlowResult;
}

/**
 * Shared Rate Us sheet and thank-you step used by Account and Home.
 */
export function RateUsFlowHost({ flow }: RateUsFlowHostProps): React.JSX.Element {
  const isThankYouVisible = flow.thankYouVariant != null;
  const thankYouMode = flow.thankYouVariant ?? 'store';
  return (
    <>
      <RateUsBottomSheet
        visible={flow.isSheetVisible}
        selectedRating={flow.selectedRating}
        feedbackText={flow.feedbackText}
        isSubmitting={flow.isSubmitting}
        submitError={flow.submitError}
        onClose={flow.closeSheet}
        onSelectRating={flow.selectRating}
        onChangeFeedback={flow.changeFeedback}
        onSubmitFeedback={flow.submitFeedback}
        onRateOnStore={flow.rateOnStore}
      />
      <RateUsThankYouModal
        visible={isThankYouVisible}
        variant={thankYouMode}
        selectedRating={flow.selectedRating}
        isRedirectingToStore={flow.isRedirectingToStore}
        onClose={flow.closeThankYou}
      />
    </>
  );
}
