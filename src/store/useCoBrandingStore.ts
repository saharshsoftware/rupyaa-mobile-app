import { create } from 'zustand';
import type { CoBrandingResponse } from '@/src/types/dsa';

export interface CoBrandingState {
  isEligible: boolean;
  logoUrl: string | null;
  hasFetched: boolean;
  setCoBranding: (value: CoBrandingResponse) => void;
  clearCoBranding: () => void;
}

const initialState = {
  isEligible: false,
  logoUrl: null,
  hasFetched: false,
} as const;

export const useCoBrandingStore = create<CoBrandingState>((set) => ({
  ...initialState,
  setCoBranding: (value) => {
    set({
      isEligible: value.isEligible,
      logoUrl: value.logoUrl,
      hasFetched: true,
    });
  },
  clearCoBranding: () => {
    set({ ...initialState });
  },
}));
