import { Alert, BackHandler, Platform } from 'react-native';

import { resetFreeRaspEligibilitySession } from '@/src/services/security/freeRaspEligibility';
import { resolveBootstrapForJourneyEntry } from '@/src/services/security/freeRaspBootstrapGuard';
import { freeRaspBootstrapState } from '@/src/services/security/freeRaspBootstrapState';
import {
  selectIsLoanJourneyBlocked,
  useDeviceSecurityStore,
} from '@/src/store/deviceSecurityStore';
import { getSecurityThreatMessage, type SecurityThreatId } from '@/src/types/deviceSecurity';
import { clearSensitiveStateOnThreat, resetSensitiveThreatCleanup } from './clearSensitiveStateOnThreat';
import { resolveSecurityThreatAction } from './securityThreatClassification';

const PRIVILEGED_ACCESS_THREAT: SecurityThreatId = 'ROOT_OR_JAILBREAK_DETECTED';

const handledHardExitThreats = new Set<string>();
const loggedBlockingThreats = new Set<string>();

const SECURITY_ALERT_TITLE = 'Security notice';

export const exitApp = (): void => {
  BackHandler.exitApp();
};

export const recordJourneyBlockingThreat = (threat: SecurityThreatId): void => {
  if (Platform.OS === 'web') {
    return;
  }

  if (resolveSecurityThreatAction(threat) === 'log_only') {
    if (!loggedBlockingThreats.has(threat)) {
      loggedBlockingThreats.add(threat);
      console.warn('[freeRASP] Security event (log only):', threat);
    }
    return;
  }

  useDeviceSecurityStore.getState().addBlockingThreat(threat);
  clearSensitiveStateOnThreat(threat === PRIVILEGED_ACCESS_THREAT);

  if (loggedBlockingThreats.has(threat)) {
    return;
  }

  loggedBlockingThreats.add(threat);
  console.warn('[freeRASP] App blocked:', threat);
};

export const isLoanJourneyBlocked = (): boolean =>
  selectIsLoanJourneyBlocked(useDeviceSecurityStore.getState());

export const getLoanJourneyBlockMessage = (): string => {
  const { blockingThreats } = useDeviceSecurityStore.getState();
  return getSecurityThreatMessage(blockingThreats[0]);
};

export const showLoanJourneyBlockedAlert = (): void => {
  Alert.alert(SECURITY_ALERT_TITLE, getLoanJourneyBlockMessage(), [{ text: 'OK' }], {
    cancelable: true,
  });
};

export const tryOpenLoanJourney = (onAllowed: () => void): void => {
  const bootstrapStatus = resolveBootstrapForJourneyEntry();
  if (bootstrapStatus === 'failed') {
    showLoanJourneyBlockedAlert();
    return;
  }

  if (!isLoanJourneyBlocked()) {
    onAllowed();
    return;
  }
  showLoanJourneyBlockedAlert();
};

export const handlePrivilegedAccessDetected = (): void => {
  if (Platform.OS === 'web') {
    return;
  }

  recordJourneyBlockingThreat(PRIVILEGED_ACCESS_THREAT);

  if (handledHardExitThreats.has(PRIVILEGED_ACCESS_THREAT)) {
    return;
  }

  handledHardExitThreats.add(PRIVILEGED_ACCESS_THREAT);
  useDeviceSecurityStore.getState().markCompromised(PRIVILEGED_ACCESS_THREAT);
};

export const resetDeviceSecuritySession = (): void => {
  handledHardExitThreats.clear();
  loggedBlockingThreats.clear();
  resetSensitiveThreatCleanup();
  resetFreeRaspEligibilitySession();
  freeRaspBootstrapState.reset();
  useDeviceSecurityStore.getState().resetSecurityState();
};