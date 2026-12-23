import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '@/src/constants/data';

// reloadAsync() resets the JS VM but not the native process, so the native
// freeRASP SDK is still "started" from before the reload.
const RELOAD_FLAG_MAX_AGE_MS = 60_000;

export async function markNextLaunchAsOtaReload(): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.freeRaspOtaReloadAt, Date.now().toString());
}

/**
 * Persists when talsecStart() succeeded so a subsequent reloadAsync() boot can
 * skip re-starting the native SDK even if markNextLaunchAsOtaReload() was not called.
 */
export async function markFreeRaspNativeStarted(): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.freeRaspNativeStartedAt, Date.now().toString());
}

/**
 * Reads and clears the OTA-reload flag, returning true only if it was set
 * recently enough to trust that this launch is the reloadAsync() relaunch
 * (not an unrelated cold start that happened to find a stale flag).
 */
export async function consumeIsFreshOtaReload(): Promise<boolean> {
  const storedAt = await AsyncStorage.getItem(STORAGE_KEYS.freeRaspOtaReloadAt);
  await AsyncStorage.removeItem(STORAGE_KEYS.freeRaspOtaReloadAt);
  if (!storedAt) {
    return false;
  }
  return Date.now() - Number(storedAt) < RELOAD_FLAG_MAX_AGE_MS;
}

/**
 * True when this boot is the JS relaunch after reloadAsync() OTA apply.
 * Cold starts always call talsecStart(); the "already running" catch handles
 * OTA relaunches that did not set the reload flag.
 */
export async function shouldSkipTalsecStart(): Promise<boolean> {
  return consumeIsFreshOtaReload();
}
