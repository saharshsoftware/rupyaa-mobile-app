/**
 * HTTPS partner handoff URL returned after a rejected loan application.
 */
export type RejectionRedirectUrl = string;

/**
 * Raw DSA rejection-redirect payload from GET /dsa/offers/rejection-redirect.
 */
export interface RejectionRedirectResponse {
  success: boolean;
  redirectUrl?: RejectionRedirectUrl;
}

/**
 * Parsed DSA co-branding result. Partner branding is used only when
 * `isEligible` is true and `logoUrl` is a valid http(s) URL.
 */
export interface CoBrandingResponse {
  isEligible: boolean;
  logoUrl: string | null;
}

export type PartnerLogoFormat = 'svg' | 'raster';

/**
 * A partner logo that has been downloaded or measured and is ready to render.
 */
export interface LoadedPartnerLogo {
  url: string;
  format: PartnerLogoFormat;
  aspectRatio: number;
  svgXml: string | null;
}
