import React, { useCallback, useState } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { AppText } from '../AppText';
import { RateStarTiles } from './RateStarTiles';
import { RateUsFlowHost } from './RateUsFlowHost';
import { useRateUsFlow } from '@/src/hooks/useRateUsFlow';
import { useRequestAppStoreReview } from '@/src/hooks/useRequestAppStoreReview';
import { colors, radius, spacing, typography } from '@/src/theme';

const DEFAULT_TITLE = 'Rate your Rupyaa experience';
const DEFAULT_SUBTITLE = 'Your feedback helps us serve you better';
const SUCCESS_STAR_ICON_SIZE = 32;

export type RateExperienceCardAppearance = 'default' | 'success';

export interface RateExperienceCardProps {
  title?: string;
  subtitle?: string;
  showRateButton?: boolean;
  footerHint?: string;
  appearance?: RateExperienceCardAppearance;
}

export function RateExperienceCard({
  title = DEFAULT_TITLE,
  subtitle = DEFAULT_SUBTITLE,
  showRateButton = true,
  footerHint,
  appearance = 'default',
}: RateExperienceCardProps): React.JSX.Element {
  const [selectedRating, setSelectedRating] = useState(0);
  const rateUsFlow = useRateUsFlow();
  const { isRequesting, requestReview } = useRequestAppStoreReview();
  const isSuccess = appearance === 'success';
  const usesSharedRateFlow = !isSuccess;
  const displayedRating = usesSharedRateFlow ? rateUsFlow.selectedRating : selectedRating;
  const isStarsDisabled = usesSharedRateFlow
    ? rateUsFlow.isSubmitting || rateUsFlow.isRedirectingToStore
    : isRequesting;
  const isRateDisabled = usesSharedRateFlow ? false : selectedRating < 1 || isRequesting;
  const openSharedSheet = rateUsFlow.openSheet;
  const openSharedSheetWithRating = rateUsFlow.openSheetWithRating;
  const sharedSelectedRating = rateUsFlow.selectedRating;
  const handleSelectRating = useCallback((rating: number): void => {
    if (usesSharedRateFlow) {
      openSharedSheetWithRating(rating);
      return;
    }
    setSelectedRating(rating);
    if (!showRateButton) {
      requestReview();
    }
  }, [openSharedSheetWithRating, requestReview, showRateButton, usesSharedRateFlow]);
  const handleRatePress = useCallback((): void => {
    if (usesSharedRateFlow) {
      if (sharedSelectedRating >= 1) {
        openSharedSheetWithRating(sharedSelectedRating);
        return;
      }
      openSharedSheet();
      return;
    }
    if (selectedRating < 1) {
      return;
    }
    requestReview();
  }, [
    openSharedSheet,
    openSharedSheetWithRating,
    requestReview,
    selectedRating,
    sharedSelectedRating,
    usesSharedRateFlow,
  ]);
  return (
    <View style={[styles.card, isSuccess ? styles.successCard : styles.defaultCard]}>
      <AppText
        variant="bodyLarge"
        weight={isSuccess ? 'bold' : 'semiBold'}
        color="black"
        style={[styles.title, isSuccess && styles.successTitle]}
      >
        {title}
      </AppText>
      <AppText
        variant={isSuccess ? 'caption' : 'captionSmall'}
        color="gray"
        style={[styles.subtitle, isSuccess && styles.successSubtitle]}
      >
        {subtitle}
      </AppText>
      <View style={[styles.starRow, isSuccess && styles.successStarRow]}>
        <RateStarTiles
          selectedRating={displayedRating}
          isDisabled={isStarsDisabled}
          gap={isSuccess ? spacing.sm : undefined}
          tileRadius={isSuccess ? radius.lg : undefined}
          iconSize={isSuccess ? SUCCESS_STAR_ICON_SIZE : undefined}
          flat={isSuccess}
          onSelectRating={handleSelectRating}
        />
      </View>
      {footerHint != null && footerHint.length > 0 ? (
        <AppText
          variant="captionSmall"
          color="gray"
          style={[styles.footerHint, isSuccess && styles.successFooterHint]}
          align="center"
        >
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
      {usesSharedRateFlow ? <RateUsFlowHost flow={rateUsFlow} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.background.cream,
    borderWidth: 1,
    borderColor: colors.primary.opacity40,
    borderRadius: radius.xl,
  },
  defaultCard: {
    paddingVertical: spacing.base,
    paddingHorizontal: spacing.base,
  },
  title: {
    lineHeight: typography.fontSize.lg * typography.lineHeight.tight,
  },
  subtitle: {
    marginTop: spacing.xs,
  },
  starRow: {
    marginTop: spacing.base,
  },
  footerHint: {
    marginTop: spacing.md,
  },
  successCard: {
    borderRadius: radius['2xl'],
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  successTitle: {
    lineHeight: typography.fontSize.lg * typography.lineHeight.normal,
  },
  successSubtitle: {
    marginTop: spacing.sm,
  },
  successStarRow: {
    marginTop: spacing.lg,
  },
  successFooterHint: {
    marginTop: spacing.lg,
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
