import { useCallback, useEffect, useRef, useState } from 'react';
import { Keyboard } from 'react-native';
import { RATING_CONFIG } from '@/src/config/rating';
import { openStoreListing, submitAppFeedback, submitCustomerRating } from '@/src/services/rating';
import type { RateUsThankYouVariant } from '@/src/types/rating';

export interface UseRateUsFlowResult {
  readonly isSheetVisible: boolean;
  readonly thankYouVariant: RateUsThankYouVariant | null;
  readonly selectedRating: number;
  readonly feedbackText: string;
  readonly isSubmitting: boolean;
  readonly isRedirectingToStore: boolean;
  readonly submitError: string;
  readonly openSheet: () => void;
  readonly openSheetWithRating: (rating: number) => void;
  readonly closeSheet: () => void;
  readonly closeThankYou: () => void;
  readonly selectRating: (rating: number) => void;
  readonly changeFeedback: (value: string) => void;
  readonly submitFeedback: () => void;
  readonly rateOnStore: () => void;
}

/**
 * Owns Rate Us session state for Account and Home: sheet, rating, feedback,
 * store redirect, and thank-you presentation. Resets on every fresh open.
 */
export function useRateUsFlow(onSubmitted?: () => void): UseRateUsFlowResult {
  const onSubmittedRef = useRef(onSubmitted);
  const [isSheetVisible, setIsSheetVisible] = useState(false);
  const [thankYouVariant, setThankYouVariant] = useState<RateUsThankYouVariant | null>(null);
  const [selectedRating, setSelectedRating] = useState(0);
  const [feedbackText, setFeedbackText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRedirectingToStore, setIsRedirectingToStore] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const isActiveRef = useRef(true);
  const isActionLockedRef = useRef(false);
  const storeRedirectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    onSubmittedRef.current = onSubmitted;
  }, [onSubmitted]);
  const resetSession = useCallback((): void => {
    setSelectedRating(0);
    setFeedbackText('');
    setIsSubmitting(false);
    setIsRedirectingToStore(false);
    setSubmitError('');
    isActionLockedRef.current = false;
  }, []);
  useEffect(() => {
    return () => {
      isActiveRef.current = false;
      if (storeRedirectTimeoutRef.current) {
        clearTimeout(storeRedirectTimeoutRef.current);
        storeRedirectTimeoutRef.current = null;
      }
    };
  }, []);
  const openSheet = useCallback((): void => {
    resetSession();
    setThankYouVariant(null);
    setIsSheetVisible(true);
  }, [resetSession]);
  const openSheetWithRating = useCallback((rating: number): void => {
    if (rating < RATING_CONFIG.minRating || rating > RATING_CONFIG.maxRating) {
      return;
    }
    resetSession();
    setThankYouVariant(null);
    setSelectedRating(rating);
    setIsSheetVisible(true);
  }, [resetSession]);
  const closeSheet = useCallback((): void => {
    if (isActionLockedRef.current) {
      return;
    }
    Keyboard.dismiss();
    setIsSheetVisible(false);
    resetSession();
  }, [resetSession]);
  const closeThankYou = useCallback((): void => {
    setThankYouVariant(null);
    isActionLockedRef.current = false;
  }, []);
  const selectRating = useCallback((rating: number): void => {
    if (isActionLockedRef.current) {
      return;
    }
    setSelectedRating(rating);
    setSubmitError('');
  }, []);
  const changeFeedback = useCallback((value: string): void => {
    setFeedbackText(value.slice(0, RATING_CONFIG.feedbackMaxLength));
    setSubmitError('');
  }, []);
  const submitFeedback = useCallback((): void => {
    const trimmedFeedback = feedbackText.trim();
    if (isActionLockedRef.current || selectedRating < 1 || trimmedFeedback.length === 0) {
      return;
    }
    isActionLockedRef.current = true;
    setIsSubmitting(true);
    setSubmitError('');
    void submitAppFeedback({
      rating: selectedRating,
      feedback: trimmedFeedback,
    })
      .then((response) => {
        if (!isActiveRef.current) {
          return;
        }
        if (!response.success) {
          setSubmitError(response.error.message);
          isActionLockedRef.current = false;
          return;
        }
        onSubmittedRef.current?.();
        Keyboard.dismiss();
        setIsSheetVisible(false);
        setThankYouVariant('feedback');
      })
      .finally(() => {
        if (isActiveRef.current) {
          setIsSubmitting(false);
        }
      });
  }, [feedbackText, selectedRating]);
  const rateOnStore = useCallback((): void => {
    if (isActionLockedRef.current || selectedRating < RATING_CONFIG.highRatingMin) {
      return;
    }
    isActionLockedRef.current = true;
    setIsSubmitting(true);
    setSubmitError('');
    void submitCustomerRating({ rating: selectedRating })
      .then((response) => {
        if (!isActiveRef.current) {
          return;
        }
        if (!response.success) {
          setSubmitError(response.error.message);
          isActionLockedRef.current = false;
          return;
        }
        onSubmittedRef.current?.();
        Keyboard.dismiss();
        setIsSheetVisible(false);
        setThankYouVariant('store');
        setIsRedirectingToStore(true);
        storeRedirectTimeoutRef.current = setTimeout(() => {
          storeRedirectTimeoutRef.current = null;
          void openStoreListing().finally(() => {
            if (isActiveRef.current) {
              setIsRedirectingToStore(false);
              isActionLockedRef.current = false;
            }
          });
        }, RATING_CONFIG.storeRedirectDelayMs);
      })
      .finally(() => {
        if (isActiveRef.current) {
          setIsSubmitting(false);
        }
      });
  }, [selectedRating]);
  return {
    isSheetVisible,
    thankYouVariant,
    selectedRating,
    feedbackText,
    isSubmitting,
    isRedirectingToStore,
    submitError,
    openSheet,
    openSheetWithRating,
    closeSheet,
    closeThankYou,
    selectRating,
    changeFeedback,
    submitFeedback,
    rateOnStore,
  };
}
