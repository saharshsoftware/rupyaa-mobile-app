import React, { useCallback, useState } from 'react';
import { Image, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { AppText } from '../AppText';
import { IMAGES } from '@/src/constants/images';
import { useRequestAppStoreReview } from '@/src/hooks/useRequestAppStoreReview';
import { colors, radius, spacing, typography } from '@/src/theme';

const STAR_VALUES = [1, 2, 3, 4, 5] as const;
const STAR_ICON_SIZE = 28;
const STAR_TILE_FILLS = ['#FFF6D6', '#FFF0C4', '#FFE8AC', '#FFE29A', '#FFD56A'] as const;
const DEFAULT_TITLE = 'Rate your Rupyaa experience';
const DEFAULT_SUBTITLE = 'Your feedback helps us serve you better';

export interface RateExperienceCardProps {
  title?: string;
  subtitle?: string;
  showRateButton?: boolean;
  footerHint?: string;
}

interface RateStarIconProps {
  isFilled: boolean;
}

function RateStarIcon({ isFilled }: RateStarIconProps): React.JSX.Element {
  return (
    <Image
      source={isFilled ? IMAGES.RATE_STAR_FILLED : IMAGES.RATE_STAR_OUTLINE}
      style={styles.starIcon}
      resizeMode="contain"
    />
  );
}

interface StarTileProps {
  starValue: number;
  selectedRating: number;
  isDisabled: boolean;
  onSelectRating: (rating: number) => void;
}

function StarTile({
  starValue,
  selectedRating,
  isDisabled,
  onSelectRating,
}: StarTileProps): React.JSX.Element {
  const { t } = useTranslation();
  const isIdle = selectedRating === 0;
  // Click N → fill stars 1..N (solid interior); rest stay outline.
  const isStarFilled = !isIdle && starValue <= selectedRating;
  const hasStrongBorder = isIdle
    ? starValue === STAR_VALUES.length
    : starValue === selectedRating;
  const handlePress = (): void => {
    onSelectRating(starValue);
  };
  return (
    <TouchableOpacity
      style={[
        styles.starTile,
        { backgroundColor: STAR_TILE_FILLS[starValue - 1] },
        hasStrongBorder && styles.starTileChosen,
      ]}
      onPress={handlePress}
      disabled={isDisabled}
      activeOpacity={0.85}
      accessibilityRole="button"
      accessibilityLabel={t('Rate {{count}} stars', { count: starValue })}
      accessibilityState={{ selected: isStarFilled, disabled: isDisabled }}
    >
      <RateStarIcon isFilled={isStarFilled} />
    </TouchableOpacity>
  );
}

export function RateExperienceCard({
  title = DEFAULT_TITLE,
  subtitle = DEFAULT_SUBTITLE,
  showRateButton = true,
  footerHint,
}: RateExperienceCardProps): React.JSX.Element {
  const [selectedRating, setSelectedRating] = useState(0);
  const { isRequesting, requestReview } = useRequestAppStoreReview();
  const isRateDisabled = selectedRating < 1 || isRequesting;
  const handleSelectRating = useCallback((rating: number): void => {
    setSelectedRating(rating);
    if (!showRateButton) {
      requestReview();
    }
  }, [requestReview, showRateButton]);
  const handleRatePress = useCallback((): void => {
    if (selectedRating < 1) {
      return;
    }
    requestReview();
  }, [requestReview, selectedRating]);
  return (
    <View style={styles.card}>
      <AppText variant="bodyLarge" weight="semiBold" color="black" style={styles.title}>
        {title}
      </AppText>
      <AppText variant="captionSmall" color="gray" style={styles.subtitle}>
        {subtitle}
      </AppText>
      <View style={styles.starRow}>
        {STAR_VALUES.map((starValue) => (
          <StarTile
            key={starValue}
            starValue={starValue}
            selectedRating={selectedRating}
            isDisabled={isRequesting}
            onSelectRating={handleSelectRating}
          />
        ))}
      </View>
      {footerHint != null && footerHint.length > 0 ? (
        <AppText variant="captionSmall" color="gray" style={styles.footerHint} align="center">
          {footerHint}
        </AppText>
      ) : null}
      {showRateButton ? (
        <TouchableOpacity
          style={[styles.rateButton, isRateDisabled && styles.rateButtonDisabled]}
          onPress={handleRatePress}
          disabled={isRateDisabled}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityState={{ disabled: isRateDisabled }}
        >
          <AppText variant="body" weight="bold" color="black">
            Rate Us
          </AppText>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.background.cream,
    borderWidth: 1,
    borderColor: colors.primary.opacity40,
    borderRadius: radius.xl,
    padding: spacing.base,
  },
  title: {
    lineHeight: typography.fontSize.lg * typography.lineHeight.tight,
  },
  subtitle: {
    marginTop: spacing.xs,
  },
  starRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.base,
  },
  starIcon: {
    width: STAR_ICON_SIZE,
    height: STAR_ICON_SIZE,
  },
  starTile: {
    flex: 1,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.primary.main,
    borderRadius: radius.md,
    shadowColor: colors.primary.main,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.16,
    shadowRadius: 6,
    elevation: 2,
  },
  starTileChosen: {
    borderWidth: 2,
  },
  footerHint: {
    marginTop: spacing.md,
  },
  rateButton: {
    height: spacing['4xl'],
    marginTop: spacing.base,
    borderRadius: radius.md,
    backgroundColor: colors.primary.main,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rateButtonDisabled: {
    opacity: 0.5,
  },
});
