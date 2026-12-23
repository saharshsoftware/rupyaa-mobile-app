import type { SecurityThreatId } from '@/src/types/deviceSecurity';

export const FREERASP_BOOTSTRAP_TIMEOUT_MS = 20_000;

export type FreeRaspBootstrapStatus =
  | 'pending'
  | 'ready'
  | 'failed'
  | 'skipped';

export interface FreeRaspBootstrapSnapshot {
  status: FreeRaspBootstrapStatus;
  talsecStartResolved: boolean;
  talsecStartAccepted: boolean;
  allChecksFinished: boolean;
  initializationError: string | null;
  earlyInstrumentationSuspected: boolean;
  failureThreat: SecurityThreatId | null;
}

const initialSnapshot: FreeRaspBootstrapSnapshot = {
  status: 'pending',
  talsecStartResolved: false,
  talsecStartAccepted: false,
  allChecksFinished: false,
  initializationError: null,
  earlyInstrumentationSuspected: false,
  failureThreat: null,
};

let snapshot: FreeRaspBootstrapSnapshot = { ...initialSnapshot };
let bootstrapSkipped = false;

// freerasp-react-native 4.x signals readiness via talsecStart() + allChecksFinished — there is no `started` threat callback.
const isBootstrapComplete = (state: FreeRaspBootstrapSnapshot): boolean =>
  state.talsecStartResolved &&
  state.talsecStartAccepted &&
  state.allChecksFinished &&
  !state.initializationError &&
  !state.earlyInstrumentationSuspected;

export const freeRaspBootstrapState = {
  reset(): void {
    snapshot = { ...initialSnapshot };
    bootstrapSkipped = false;
  },

  markSkipped(): void {
    bootstrapSkipped = true;
    snapshot = {
      ...snapshot,
      status: 'skipped',
    };
  },

  isSkipped(): boolean {
    return bootstrapSkipped;
  },

  markTalsecStartResult(response: string | null | undefined): void {
    const accepted = response === 'freeRASP started';
    snapshot = {
      ...snapshot,
      talsecStartResolved: true,
      talsecStartAccepted: accepted,
      status: accepted ? snapshot.status : 'failed',
      failureThreat: accepted ? snapshot.failureThreat : 'SECURITY_SDK_NOT_INITIALIZED',
    };
  },

  markAllChecksFinished(): void {
    snapshot = {
      ...snapshot,
      allChecksFinished: true,
    };
    if (isBootstrapComplete(snapshot)) {
      snapshot = { ...snapshot, status: 'ready' };
    }
  },

  markInitializationError(message: string): void {
    snapshot = {
      ...snapshot,
      initializationError: message,
      status: 'failed',
      failureThreat: 'SECURITY_SDK_NOT_INITIALIZED',
    };
  },

  markEarlyInstrumentationSuspected(): void {
    snapshot = {
      ...snapshot,
      earlyInstrumentationSuspected: true,
      status: 'failed',
      failureThreat: 'HOOKING_FRIDA_DETECTED',
    };
  },

  markBootstrapTimeout(): void {
    if (snapshot.status === 'ready' || snapshot.status === 'skipped') {
      return;
    }
    snapshot = {
      ...snapshot,
      status: 'failed',
      failureThreat: snapshot.failureThreat ?? 'SECURITY_SDK_NOT_INITIALIZED',
    };
  },

  getSnapshot(): FreeRaspBootstrapSnapshot {
    return snapshot;
  },

  isReady(): boolean {
    return snapshot.status === 'ready';
  },

  isPending(): boolean {
    return snapshot.status === 'pending';
  },

  isFailed(): boolean {
    return snapshot.status === 'failed';
  },

  getFailureThreat(): SecurityThreatId | null {
    if (snapshot.status === 'ready' || snapshot.status === 'skipped') {
      return null;
    }
    return snapshot.failureThreat ?? 'SECURITY_SDK_NOT_INITIALIZED';
  },
};
