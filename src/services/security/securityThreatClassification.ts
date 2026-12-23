import type { SecurityThreatId } from '@/src/types/deviceSecurity';

type SecurityThreatAction = 'log_only' | 'journey_block' | 'hard_exit';

const LOG_ONLY_THREATS = new Set<SecurityThreatId>([
  'DEVICE_PASSCODE_NOT_SET',
  'SCREENSHOT_DETECTED',
  'SCREEN_RECORDING_DETECTED',
  'SECURITY_SDK_NOT_INITIALIZED',
]);

const HARD_EXIT_THREATS = new Set<SecurityThreatId>(['ROOT_OR_JAILBREAK_DETECTED']);

export const resolveSecurityThreatAction = (threat: SecurityThreatId): SecurityThreatAction => {
  if (LOG_ONLY_THREATS.has(threat)) {
    return 'log_only';
  }
  if (HARD_EXIT_THREATS.has(threat)) {
    return 'hard_exit';
  }
  return 'journey_block';
};