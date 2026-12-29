import { useCoBrandingStore } from '@/src/store/useCoBrandingStore';
import type { CoBrandingResponse } from '@/src/types/dsa';
import { createAsyncCache } from '@/src/utils/async-cache';

type CoBrandingCache = ReturnType<typeof createAsyncCache<CoBrandingResponse>>;

function createCoBrandingCache(): CoBrandingCache {
  return createAsyncCache<CoBrandingResponse>({
    shouldCache: () => true,
  });
}

let coBrandingCache = createCoBrandingCache();

/** Returns the in-memory co-branding cache for the current session. */
export function getCoBrandingCache(): CoBrandingCache {
  return coBrandingCache;
}

/**
 * Drops cached and in-memory co-branding so the next session starts clean.
 * Replacing the cache instance ignores responses from a fetch started before reset.
 */
export function resetCoBranding(): void {
  coBrandingCache = createCoBrandingCache();
  useCoBrandingStore.getState().clearCoBranding();
}
