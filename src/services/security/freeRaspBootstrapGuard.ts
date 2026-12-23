import { freeRaspConfig } from '@/src/services/security/freeRaspConfig';
import { recordJourneyBlockingThreat } from '@/src/services/security/deviceSecurityService';
import { resolveSecurityThreatAction } from '@/src/services/security/securityThreatClassification';
import { useDeviceSecurityStore } from '@/src/store/deviceSecurityStore';
import type { SecurityThreatId } from '@/src/types/deviceSecurity';

import {
  freeRaspBootstrapState,
  FREERASP_BOOTSTRAP_TIMEOUT_MS,
} from './freeRaspBootstrapState';

let timeoutHandle: ReturnType<typeof setTimeout> | null = null;

export const enforceFreeRaspBootstrapFailure = (): void => {
  if (!freeRaspConfig.isProd || freeRaspBootstrapState.isSkipped()) {
    return;
  }

  const threat = freeRaspBootstrapState.getFailureThreat();
  if (!threat) {
    return;
  }

  recordJourneyBlockingThreat(threat);
};

export const startFreeRaspBootstrapWatchdog = (): void => {
  if (!freeRaspConfig.isProd || freeRaspBootstrapState.isSkipped()) {
    return;
  }

  if (timeoutHandle) {
    clearTimeout(timeoutHandle);
  }

  timeoutHandle = setTimeout(() => {
    if (freeRaspBootstrapState.isReady() || freeRaspBootstrapState.isSkipped()) {
      return;
    }

    freeRaspBootstrapState.markBootstrapTimeout();
    enforceFreeRaspBootstrapFailure();
  }, FREERASP_BOOTSTRAP_TIMEOUT_MS);
};

export const stopFreeRaspBootstrapWatchdog = (): void => {
  if (timeoutHandle) {
    clearTimeout(timeoutHandle);
    timeoutHandle = null;
  }
};

const BOOTSTRAP_FAILURE_THREAT: SecurityThreatId = 'SECURITY_SDK_NOT_INITIALIZED';

export const clearBootstrapFailureBlock = (): void => {
  useDeviceSecurityStore.getState().removeBlockingThreat(BOOTSTRAP_FAILURE_THREAT);
};

const shouldBlockJourneyForBootstrapFailure = (): boolean => {
  const threat = freeRaspBootstrapState.getFailureThreat();
  if (!threat) {
    return false;
  }
  return resolveSecurityThreatAction(threat) !== 'log_only';
};

export function resolveBootstrapForJourneyEntry():
  | 'ready'
  | 'pending'
  | 'failed'
  | 'skipped' {
  if (!freeRaspConfig.isProd || freeRaspBootstrapState.isSkipped()) {
    return 'skipped';
  }

  if (freeRaspBootstrapState.isReady() || freeRaspBootstrapState.isPending()) {
    return freeRaspBootstrapState.isReady() ? 'ready' : 'pending';
  }

  enforceFreeRaspBootstrapFailure();
  if (!shouldBlockJourneyForBootstrapFailure()) {
    return 'pending';
  }
  return 'failed';
}

export const verifyFreeRaspBootstrapOnSensitiveEntry = (): boolean => {
  if (!freeRaspConfig.isProd || freeRaspBootstrapState.isSkipped()) {
    return true;
  }

  if (freeRaspBootstrapState.isReady() || freeRaspBootstrapState.isPending()) {
    return true;
  }

  enforceFreeRaspBootstrapFailure();
  return !shouldBlockJourneyForBootstrapFailure();
};