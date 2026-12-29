import { useEffect, useState } from 'react';
import { loadPartnerLogo } from '@/src/services/dsa/partnerLogoLoader';
import { selectIsAuthenticated, useAuthStore } from '@/src/store/useAuthStore';
import { useCoBrandingStore } from '@/src/store/useCoBrandingStore';
import type { LoadedPartnerLogo } from '@/src/types/dsa';

/**
 * Loads the partner logo for an eligible authenticated session.
 * Returns null until the logo is ready, and ignores results after unmount.
 */
export function usePartnerLogo(showPartnerLogo = true): LoadedPartnerLogo | null {
  const isAuthenticated = useAuthStore(selectIsAuthenticated);
  const isEligible = useCoBrandingStore((state) => state.isEligible);
  const logoUrl = useCoBrandingStore((state) => state.logoUrl);
  const [loadedLogo, setLoadedLogo] = useState<LoadedPartnerLogo | null>(null);

  const canShowPartnerLogo =
    showPartnerLogo && isAuthenticated && isEligible && logoUrl != null;

  useEffect(() => {
    if (!canShowPartnerLogo || logoUrl == null) {
      return;
    }

    let isActive = true;

    void loadPartnerLogo(logoUrl)
      .then((result) => {
        if (isActive) {
          setLoadedLogo(result);
        }
      })
      .catch(() => {
        if (isActive) {
          setLoadedLogo(null);
        }
      });

    return () => {
      isActive = false;
    };
  }, [canShowPartnerLogo, logoUrl]);

  if (!canShowPartnerLogo || loadedLogo == null || loadedLogo.url !== logoUrl) {
    return null;
  }
  return loadedLogo;
}
