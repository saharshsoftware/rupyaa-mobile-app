import { useEffect } from 'react';
import {
  onInvalidCallback,
  removeRaspExecutionStateEventListener,
  removeThreatListener,
  setRaspExecutionStateListener,
  setThreatListeners,
  talsecStart,
} from 'freerasp-react-native';
import type {
  RaspExecutionStateEventActions,
  TalsecConfig,
  ThreatEventActions,
} from 'freerasp-react-native';

import { fetchAndStoreAppConfig } from '@/src/hooks/useExternalAppConfig';

import {
  enforceFreeRaspBootstrapFailure,
  startFreeRaspBootstrapWatchdog,
  stopFreeRaspBootstrapWatchdog,
} from './freeRaspBootstrapGuard';
import { freeRaspBootstrapState } from './freeRaspBootstrapState';
import { markFreeRaspNativeStarted, shouldSkipTalsecStart } from './freeRaspReloadGuard';

/**
 * Drop-in replacement for freerasp-react-native's useFreeRasp. That hook guards
 * double-starting the native SDK with a module-level JS flag, but
 * Updates.reloadAsync() (OTA "Update now") destroys and recreates the whole JS
 * VM without restarting the native process — the JS flag resets to false while
 * the native SDK is still running, so calling talsecStart() again crashes
 * natively. Skip the native start (but still re-register JS listeners) when
 * this boot is the relaunch from a just-applied OTA update.
 */
export const useFreeRaspSafe = (
  config: TalsecConfig,
  actions: ThreatEventActions,
  raspExecutionStateActions?: RaspExecutionStateEventActions
) => {
  useEffect(() => {
    let cancelled = false;

    (async () => {
      freeRaspBootstrapState.reset();
      await setThreatListeners(actions);
      if (raspExecutionStateActions) {
        await setRaspExecutionStateListener(raspExecutionStateActions);
      }

      // Load /external/config before native checks (test-phone lists, etc.).
      await fetchAndStoreAppConfig();

      if (await shouldSkipTalsecStart()) {
        freeRaspBootstrapState.markSkipped();
        return;
      }

      startFreeRaspBootstrapWatchdog();

      try {
        const response = await talsecStart(config);
        if (cancelled) {
          return;
        }

        freeRaspBootstrapState.markTalsecStartResult(response);
        if (response !== 'freeRASP started') {
          onInvalidCallback();
          enforceFreeRaspBootstrapFailure();
          return;
        }

        void markFreeRaspNativeStarted();
      } catch (e: unknown) {
        const err = e as { code?: string; message?: string };
        const msg = String(err?.message ?? '').toLowerCase();
        const isAlreadyRunning = msg.includes('already') || msg.includes('consumed');
        if (isAlreadyRunning) {
          console.warn('[freeRASP] talsecStart skipped — SDK already running in native layer');
          freeRaspBootstrapState.markTalsecStartResult('freeRASP started');
          // Native checks already ran before this JS boot — do not wait for allChecksFinished again.
          freeRaspBootstrapState.markAllChecksFinished();
          stopFreeRaspBootstrapWatchdog();
          return;
        }

        console.error(`[freeRASP] ${err.code ?? 'unknown'}: ${err.message ?? 'talsecStart failed'}`);
        freeRaspBootstrapState.markInitializationError(err.message ?? 'talsecStart failed');
        enforceFreeRaspBootstrapFailure();
      }
    })();

    return () => {
      cancelled = true;
      stopFreeRaspBootstrapWatchdog();
      (async () => {
        await removeThreatListener();
        await removeRaspExecutionStateEventListener();
      })();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
};
