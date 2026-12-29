import { Image } from 'react-native';
import { parse } from 'react-native-svg';
import { inlineStyles } from 'react-native-svg/css';
import type { LoadedPartnerLogo } from '@/src/types/dsa';
import {
  ensureSvgViewBox,
  isSvgLogoUrl,
  readSvgAspectRatio,
} from '@/src/utils/partnerLogo';

const partnerLogoRequests = new Map<string, Promise<LoadedPartnerLogo | null>>();

function readRasterSize(
  url: string,
): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    Image.getSize(
      url,
      (width, height) => {
        resolve({ width, height });
      },
      (error) => {
        reject(error);
      },
    );
  });
}

async function loadSvgPartnerLogo(url: string): Promise<LoadedPartnerLogo | null> {
  const response = await fetch(url);
  if (!response.ok) return null;
  const xml = await response.text();
  const normalizedXml = ensureSvgViewBox(xml);
  const aspectRatio = readSvgAspectRatio(normalizedXml);
  if (aspectRatio == null) return null;
  const parsed = parse(normalizedXml, inlineStyles);
  if (!parsed) return null;
  return {
    url,
    format: 'svg',
    aspectRatio,
    svgXml: normalizedXml,
  };
}

async function loadRasterPartnerLogo(
  url: string,
): Promise<LoadedPartnerLogo | null> {
  const size = await readRasterSize(url);
  if (size.width <= 0 || size.height <= 0) return null;
  return {
    url,
    format: 'raster',
    aspectRatio: size.width / size.height,
    svgXml: null,
  };
}

async function loadPartnerLogoUncached(
  url: string,
): Promise<LoadedPartnerLogo | null> {
  try {
    if (isSvgLogoUrl(url)) {
      return await loadSvgPartnerLogo(url);
    }
    return await loadRasterPartnerLogo(url);
  } catch {
    return null;
  }
}

/**
 * Downloads or measures a partner logo once per URL.
 * Uses a plain fetch so API auth headers are never sent to the asset host.
 */
export function loadPartnerLogo(url: string): Promise<LoadedPartnerLogo | null> {
  const existing = partnerLogoRequests.get(url);
  if (existing) return existing;
  const request = loadPartnerLogoUncached(url);
  partnerLogoRequests.set(url, request);
  return request;
}
