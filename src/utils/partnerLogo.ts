import type { PartnerLogoFormat } from '@/src/types/dsa';

export interface PartnerLogoSizeInput {
  aspectRatio: number;
  height: number;
  maxWidth: number;
}

export interface PartnerLogoSize {
  width: number;
  height: number;
}

const SVG_ROOT_TAG_PATTERN = /<svg\b[^>]*>/i;
const VIEW_BOX_PATTERN = /\bviewBox\s*=\s*["']([^"']+)["']/i;

function readAttribute(tag: string, name: string): string | null {
  const pattern = new RegExp(`\\b${name}\\s*=\\s*["']([^"']+)["']`, 'i');
  const match = tag.match(pattern);
  return match?.[1] ?? null;
}

function readCssLength(value: string | null): number | null {
  if (value == null) return null;
  const trimmed = value.trim();
  if (trimmed.endsWith('%')) return null;
  const match = trimmed.match(/^([0-9]*\.?[0-9]+)/);
  if (!match) return null;
  const parsed = Number(match[1]);
  if (!Number.isFinite(parsed) || parsed <= 0) return null;
  return parsed;
}

function readSvgRootTag(xml: string): string | null {
  const match = xml.match(SVG_ROOT_TAG_PATTERN);
  return match?.[0] ?? null;
}

function readViewBoxSize(viewBox: string): { width: number; height: number } | null {
  const parts = viewBox.trim().split(/[\s,]+/).map(Number);
  if (parts.length !== 4) return null;
  const width = parts[2];
  const height = parts[3];
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return null;
  }
  return { width, height };
}

/** True when the URL path ends with `.svg`, ignoring query and hash. */
export function isSvgLogoUrl(url: string): boolean {
  const path = url.split(/[?#]/)[0] ?? url;
  return path.toLowerCase().endsWith('.svg');
}

export function readPartnerLogoFormat(url: string): PartnerLogoFormat {
  return isSvgLogoUrl(url) ? 'svg' : 'raster';
}

/** Returns width / height from an SVG document, or null when it cannot be measured. */
export function readSvgAspectRatio(xml: string): number | null {
  const rootTag = readSvgRootTag(xml);
  if (!rootTag) return null;
  const viewBox = readAttribute(rootTag, 'viewBox') ?? xml.match(VIEW_BOX_PATTERN)?.[1] ?? null;
  if (viewBox) {
    const size = readViewBoxSize(viewBox);
    if (size) return size.width / size.height;
  }
  const width = readCssLength(readAttribute(rootTag, 'width'));
  const height = readCssLength(readAttribute(rootTag, 'height'));
  if (width == null || height == null) return null;
  return width / height;
}

/** Adds a viewBox from width/height when the SVG root does not already have one. */
export function ensureSvgViewBox(xml: string): string {
  const rootTag = readSvgRootTag(xml);
  if (!rootTag) return xml;
  if (readAttribute(rootTag, 'viewBox')) return xml;
  const width = readCssLength(readAttribute(rootTag, 'width'));
  const height = readCssLength(readAttribute(rootTag, 'height'));
  if (width == null || height == null) return xml;
  return xml.replace(SVG_ROOT_TAG_PATTERN, (tag) =>
    tag.replace(/<svg\b/i, `<svg viewBox="0 0 ${width} ${height}"`),
  );
}

/** Sizes a partner logo to the app logo height, capping width at `maxWidth`. */
export function computePartnerLogoSize(input: PartnerLogoSizeInput): PartnerLogoSize {
  const { aspectRatio, height, maxWidth } = input;
  if (aspectRatio <= 0 || height <= 0 || maxWidth <= 0) {
    return { width: maxWidth, height };
  }
  const naturalWidth = height * aspectRatio;
  if (naturalWidth <= maxWidth) {
    return { width: naturalWidth, height };
  }
  return { width: maxWidth, height: maxWidth / aspectRatio };
}
