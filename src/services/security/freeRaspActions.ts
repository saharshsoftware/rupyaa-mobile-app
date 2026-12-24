import type { SecurityThreatId } from '@/src/types/deviceSecurity';

import {
  handlePrivilegedAccessDetected,
  recordJourneyBlockingThreat,
} from './deviceSecurityService';

const logTalsecEvent = (event: SecurityThreatId) => {
  console.log('[freeRASP]', event);
};

const blockJourneyForThreat = (event: SecurityThreatId) => {
  recordJourneyBlockingThreat(event);
};

export const freeRaspActions = {
  privilegedAccess: () => {
    handlePrivilegedAccessDetected();
  },
  debug: () => blockJourneyForThreat('DEBUGGER_DETECTED'),
  simulator: () => blockJourneyForThreat('EMULATOR_OR_SIMULATOR_DETECTED'),
  appIntegrity: () => blockJourneyForThreat('APP_TAMPERING_OR_WRONG_SIGNATURE'),
  unofficialStore: () => blockJourneyForThreat('UNOFFICIAL_INSTALL_SOURCE'),
  hooks: () => blockJourneyForThreat('HOOKING_FRIDA_DETECTED'),
  devMode: () => blockJourneyForThreat('ANDROID_DEVELOPER_MODE_ON'),
  adbEnabled: () => blockJourneyForThreat('ADB_ENABLED'),
  systemVPN: () => blockJourneyForThreat('VPN_DETECTED'),
  passcode: () => logTalsecEvent('DEVICE_PASSCODE_NOT_SET'),
  deviceID: () => blockJourneyForThreat('DEVICE_ID_DETECTED'),
  deviceBinding: () => blockJourneyForThreat('DEVICE_BINDING_DETECTED'),
  secureHardwareNotAvailable: () =>
    blockJourneyForThreat('SECURE_HARDWARE_NOT_AVAILABLE'),
  // obfuscationIssues: () => blockJourneyForThreat('OBFUSCATION_ISSUE'),
  screenshot: () => logTalsecEvent('SCREENSHOT_DETECTED'),
  screenRecording: () => logTalsecEvent('SCREEN_RECORDING_DETECTED'),
  multiInstance: () => blockJourneyForThreat('MULTI_INSTANCE_DETECTED'),
  timeSpoofing: () => blockJourneyForThreat('TIME_SPOOFING_DETECTED'),
  locationSpoofing: () => blockJourneyForThreat('LOCATION_SPOOFING_DETECTED'),
  unsecureWifi: () => blockJourneyForThreat('UNSECURE_WIFI_DETECTED'),
  automation: () => blockJourneyForThreat('AUTOMATION_DETECTED'),
};