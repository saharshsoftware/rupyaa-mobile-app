import { tokenStorage } from '@/src/services/auth/tokenStorage';
import { DEFAULT_CO_BRANDING, fetchCoBranding } from '@/src/services/dsa/coBrandingApi';
import { getCoBrandingCache } from '@/src/services/dsa/coBrandingCache';
import { useCoBrandingStore } from '@/src/store/useCoBrandingStore';
import type { CoBrandingResponse } from '@/src/types/dsa';

async function fetchCoBrandingFromApiAndStore(
  cache: ReturnType<typeof getCoBrandingCache>,
): Promise<CoBrandingResponse> {
  const result = await fetchCoBranding();
  if (getCoBrandingCache() === cache) {
    useCoBrandingStore.getState().setCoBranding(result);
  }
  return result;
}

/**
 * Fetches DSA co-branding once per session when an access token is present.
 * Failures yield default (ineligible) branding and never block navigation.
 */
export async function fetchAndStoreCoBranding(): Promise<CoBrandingResponse> {
  const accessToken = await tokenStorage.getAccessToken();
  if (!accessToken) {
    return DEFAULT_CO_BRANDING;
  }

  const cache = getCoBrandingCache();
  const cached = cache.getCached();
  if (cached) {
    const store = useCoBrandingStore.getState();
    if (!store.hasFetched) {
      store.setCoBranding(cached);
    }
    return cached;
  }

  return cache.getOrFetch(() => fetchCoBrandingFromApiAndStore(cache));
}
