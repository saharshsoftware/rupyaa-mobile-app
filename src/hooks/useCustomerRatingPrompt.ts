import { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { useRateUsFlow, type UseRateUsFlowResult } from '@/src/hooks/useRateUsFlow';
import { loadShouldShowCustomerRating } from '@/src/services/rating';
import { selectIsAuthenticated, useAuthStore } from '@/src/store/useAuthStore';

export interface UseCustomerRatingPromptParams {
  readonly openSheet: () => void;
  readonly isFlowActive: boolean;
  /** When false, the inline card stays until the user taps a star. */
  readonly autoOpenSheet?: boolean;
}

export interface UseCustomerRatingPromptResult {
  readonly isPromptVisible: boolean;
  readonly notifySubmitted: () => void;
}

/**
 * On screen focus, asks whether a rating prompt is allowed. Opens the
 * existing Rate Us sheet once when the backend says yes, unless auto-open is off.
 */
export function useCustomerRatingPrompt(
  params: UseCustomerRatingPromptParams,
): UseCustomerRatingPromptResult {
  const { openSheet, isFlowActive, autoOpenSheet = true } = params;
  const isAuthenticated = useAuthStore(selectIsAuthenticated);
  const [shouldShowRating, setShouldShowRating] = useState(false);
  const [hasResolved, setHasResolved] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const hasPresentedRef = useRef(false);
  const wasEligibleRef = useRef(false);
  useFocusEffect(
    useCallback(() => {
      if (!isAuthenticated) {
        setShouldShowRating(false);
        setHasResolved(true);
        return;
      }
      let isActive = true;
      void loadShouldShowCustomerRating()
        .then((shouldShow) => {
          if (!isActive) {
            return;
          }
          setShouldShowRating(shouldShow);
          setHasResolved(true);
        })
        .catch(() => {
          if (!isActive) {
            return;
          }
          setShouldShowRating(false);
          setHasResolved(true);
        });
      return () => {
        isActive = false;
      };
    }, [isAuthenticated]),
  );
  useEffect(() => {
    if (!hasResolved) {
      return;
    }
    if (shouldShowRating && !wasEligibleRef.current) {
      setHasSubmitted(false);
    }
    wasEligibleRef.current = shouldShowRating;
  }, [hasResolved, shouldShowRating]);
  useEffect(() => {
    if (!autoOpenSheet) {
      return;
    }
    if (!shouldShowRating) {
      hasPresentedRef.current = false;
      return;
    }
    if (hasSubmitted || hasPresentedRef.current) {
      return;
    }
    hasPresentedRef.current = true;
    if (isFlowActive) {
      return;
    }
    openSheet();
  }, [autoOpenSheet, hasSubmitted, isFlowActive, openSheet, shouldShowRating]);
  const notifySubmitted = useCallback((): void => {
    setHasSubmitted(true);
  }, []);
  const isPromptVisible = hasResolved && shouldShowRating && !hasSubmitted;
  return { isPromptVisible, notifySubmitted };
}

export interface UsePresentedRatingFlowResult extends UseRateUsFlowResult {
  readonly isPromptVisible: boolean;
}

export interface UsePresentedRatingFlowParams {
  /** When false, a star tap opens the sheet. Home and Account keep the default. */
  readonly autoOpenSheet?: boolean;
}

/**
 * Rate Us sheet for a screen that may show the backend rating prompt.
 */
export function usePresentedRatingFlow(
  params: UsePresentedRatingFlowParams = {},
): UsePresentedRatingFlowResult {
  const autoOpenSheet = params.autoOpenSheet ?? true;
  const submittedRef = useRef<() => void>(() => undefined);
  const handleSubmitted = useCallback((): void => {
    submittedRef.current();
  }, []);
  const rateUsFlow = useRateUsFlow(handleSubmitted);
  const isFlowActive = rateUsFlow.isSheetVisible || rateUsFlow.thankYouVariant != null;
  const { isPromptVisible, notifySubmitted } = useCustomerRatingPrompt({
    openSheet: rateUsFlow.openSheet,
    isFlowActive,
    autoOpenSheet,
  });
  useEffect(() => {
    submittedRef.current = notifySubmitted;
  }, [notifySubmitted]);
  return { ...rateUsFlow, isPromptVisible };
}
