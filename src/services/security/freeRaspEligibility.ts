import { Platform } from 'react-native';

import { appConfig } from '@/src/config/appConfig';
import { isTestOrReviewPhoneNumber } from '@/src/config/resolvedAppConfig';

import { freeRaspConfigValid } from './freeRaspConfig';

const basePlatformAndDevGate =
  Platform.OS !== 'web' &&
  (!__DEV__ || appConfig.enableFreeRaspInDev);

/**
 * Once a Play review / internal test phone is detected, keep freeRASP off for the
 * remainder of this app process — including after logout when personalDetails clears.
 */
let freeRaspSuppressedForProcess = false;

export function resolveShouldMountFreeRasp(): boolean {
  if (!basePlatformAndDevGate || !freeRaspConfigValid) {
    return false;
  }

  if (freeRaspSuppressedForProcess) {
    return false;
  }

  if (isTestOrReviewPhoneNumber()) {
    freeRaspSuppressedForProcess = true;
    return false;
  }

  return true;
}

/** Dev-panel testing only — allows freeRASP eligibility to be re-evaluated. */
export function resetFreeRaspEligibilitySession(): void {
  freeRaspSuppressedForProcess = false;
}

/** Call before clearing personalDetails so test/review phones keep freeRASP off after logout. */
export function latchFreeRaspSuppressionFromCurrentSession(): void {
  if (isTestOrReviewPhoneNumber()) {
    freeRaspSuppressedForProcess = true;
  }
}
