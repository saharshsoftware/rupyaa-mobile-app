import { API_ENDPOINTS } from '@/src/config/api';
import { apiClient } from '@/src/services/api/apiClient';
import type { ApiResponse } from '@/src/types/api';
import type { CoBrandingResponse } from '@/src/types/dsa';

export const DEFAULT_CO_BRANDING: CoBrandingResponse = {
  isEligible: false,
  logoUrl: null,
};

function readLogoUrl(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed.startsWith('https://') && !trimmed.startsWith('http://')) {
    return null;
  }
  return trimmed;
}

/**
 * Accepts co-branding only when the payload is eligible and the logo URL is http(s).
 */
export function parseCoBrandingResponse(
  response: ApiResponse<unknown>,
): CoBrandingResponse {
  if (!response.success) return DEFAULT_CO_BRANDING;
  const data = response.data;
  if (data === null || typeof data !== 'object' || Array.isArray(data)) {
    return DEFAULT_CO_BRANDING;
  }
  const record = data as Record<string, unknown>;
  const isEligible = record.isEligible === true;
  const logoUrl = readLogoUrl(record.logoUrl);
  if (!isEligible || !logoUrl) {
    return DEFAULT_CO_BRANDING;
  }
  return { isEligible: true, logoUrl };
}

/**
 * Loads DSA co-branding for the authenticated session.
 * Product code is sent by the shared API client as `X-Product-Code`.
 */
export async function fetchCoBranding(
  signal?: AbortSignal,
): Promise<CoBrandingResponse> {
  const response = await apiClient.get<unknown>(API_ENDPOINTS.dsa.coBranding, {
    signal,
  });
  return parseCoBrandingResponse(response);
}
