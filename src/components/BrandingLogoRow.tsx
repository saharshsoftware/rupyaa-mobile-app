import React, { useState, type ReactNode } from 'react';
import { Image, StyleSheet, View, type ViewStyle } from 'react-native';
import { useTranslation } from 'react-i18next';
import { SvgCss } from 'react-native-svg/css';
import { usePartnerLogo } from '@/src/hooks/usePartnerLogo';
import { spacing } from '@/src/theme';
import type { LoadedPartnerLogo } from '@/src/types/dsa';
import { computePartnerLogoSize, type PartnerLogoSize } from '@/src/utils/partnerLogo';
import { AppLogo } from './AppLogo';

export interface BrandingLogoRowProps {
  style?: ViewStyle;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  disabled?: boolean;
  /** When false, partner logo is hidden even if the session is co-branding eligible. */
  showPartnerLogo?: boolean;
}

const partnerLogoHeights = {
  xs: 21,
  sm: 28,
  md: 38,
  lg: 50,
} as const;

const PARTNER_LOGO_MAX_WIDTH_RATIO = 2.5;

interface PartnerLogoProps {
  partnerLogo: LoadedPartnerLogo;
  logoSize: PartnerLogoSize;
  accessibilityLabel: string;
  onError: () => void;
}

function PartnerLogo({
  partnerLogo,
  logoSize,
  accessibilityLabel,
  onError,
}: PartnerLogoProps) {
  if (partnerLogo.format === 'svg' && partnerLogo.svgXml) {
    return (
      <View
        style={{ width: logoSize.width, height: logoSize.height }}
        accessible
        accessibilityRole="image"
        accessibilityLabel={accessibilityLabel}
      >
        <SvgCss
          xml={partnerLogo.svgXml}
          width={logoSize.width}
          height={logoSize.height}
          onError={onError}
        />
      </View>
    );
  }

  return (
    <Image
      source={{ uri: partnerLogo.url }}
      resizeMode="contain"
      style={{ width: logoSize.width, height: logoSize.height }}
      onError={onError}
      accessibilityLabel={accessibilityLabel}
    />
  );
}

export function BrandingLogoRow({
  style,
  size = 'sm',
  disabled = false,
  showPartnerLogo = true,
}: BrandingLogoRowProps) {
  const { t } = useTranslation();
  const partnerLogo = usePartnerLogo(showPartnerLogo);
  const [failedPartnerLogoUrl, setFailedPartnerLogoUrl] = useState<string | null>(null);

  const partnerHeight = partnerLogoHeights[size];
  const partnerLoadFailed =
    partnerLogo != null && failedPartnerLogoUrl === partnerLogo.url;
  const shouldShowPartner = partnerLogo != null && !partnerLoadFailed;

  let partnerNode: ReactNode = null;
  if (shouldShowPartner && partnerLogo) {
    const logoSize = computePartnerLogoSize({
      aspectRatio: partnerLogo.aspectRatio,
      height: partnerHeight,
      maxWidth: partnerHeight * PARTNER_LOGO_MAX_WIDTH_RATIO,
    });
    partnerNode = (
      <PartnerLogo
        partnerLogo={partnerLogo}
        logoSize={logoSize}
        accessibilityLabel={t('Partner logo')}
        onError={() => setFailedPartnerLogoUrl(partnerLogo.url)}
      />
    );
  }

  return (
    <View style={[styles.row, style]}>
      <AppLogo size={size} disabled={disabled} />
      {partnerNode}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
});
