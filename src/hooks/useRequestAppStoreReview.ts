import { useCallback, useEffect, useRef, useState } from 'react';
import { requestAppStoreReview } from '@/src/services/rating';

export interface UseRequestAppStoreReviewResult {
  readonly isRequesting: boolean;
  readonly requestReview: () => void;
}

/**
 * Dedupes in-flight store-review requests and guards setState after unmount.
 */
export function useRequestAppStoreReview(): UseRequestAppStoreReviewResult {
  const [isRequesting, setIsRequesting] = useState(false);
  const isActiveRef = useRef(true);
  useEffect(() => {
    return () => {
      isActiveRef.current = false;
    };
  }, []);
  const requestReview = useCallback((): void => {
    if (isRequesting) {
      return;
    }
    setIsRequesting(true);
    void requestAppStoreReview().finally(() => {
      if (isActiveRef.current) {
        setIsRequesting(false);
      }
    });
  }, [isRequesting]);
  return { isRequesting, requestReview };
}
