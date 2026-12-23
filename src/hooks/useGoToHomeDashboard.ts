import { useCallback } from 'react';
import { router } from 'expo-router';

/**
 * Shared replace-to-home action for success / dashboard CTAs.
 */
export function useGoToHomeDashboard(): () => void {
  return useCallback((): void => {
    router.replace('/(tabs)/home');
  }, []);
}
