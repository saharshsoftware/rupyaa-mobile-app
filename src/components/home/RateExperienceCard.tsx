import React, { useCallback } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { AppText } from '../AppText';
import { RateStarTiles } from './RateStarTiles';
import { RateUsFlowHost } from './RateUsFlowHost';
import { usePresentedRatingFlow } from '@/src/hooks/useCustomerRatingPrompt';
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
  showSectionDivider?: boolean;
  /** Success screens and home keep the sheet closed until a star is tapped. */
  autoOpenSheet?: boolean;
}

function ExperienceSectionDivider(): React.JSX.Element {
  return (
    <View style={styles.dividerRow}>
      <LinearGradient
        colors={[colors.background.primary, '#7F7F7F']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.divider}
      />
      <AppText style={styles.dividerText} variant="caption">
        Share your Experience
      </AppText>
      <LinearGradient
        colors={['#7F7F7F', colors.background.primary]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.divider}
      />
    </View>
  );
}

export function RateExperienceCard({
  title = DEFAULT_TITLE,
  subtitle = DEFAULT_SUBTITLE,
  showRateButton = true,
  footerHint,
  appearance = 'default',
  showSectionDivider = false,
  autoOpenSheet = true,
}: RateExperienceCardProps): React.JSX.Element | null {
  const isSuccess = appearance === 'success';
  const rateUsFlow = usePresentedRatingFlow({ autoOpenSheet: autoOpenSheet && !isSuccess });
  const isPromptVisible = rateUsFlow.isPromptVisible;
  const isFlowActive = rateUsFlow.isSheetVisible || rateUsFlow.thankYouVariant != null;
  const displayedRating = rateUsFlow.selectedRating;
  const isStarsDisabled = rateUsFlow.isSubmitting || rateUsFlow.isRedirectingToStore;
  const openSharedSheet = rateUsFlow.openSheet;
  const openSharedSheetWithRating = rateUsFlow.openSheetWithRating;
  const sharedSelectedRating = rateUsFlow.selectedRating;
  const handleSelectRating = useCallback((rating: number): void => {
    openSharedSheetWithRating(rating);
  }, [openSharedSheetWithRating]);
  const handleRatePress = useCallback((): void => {
    if (sharedSelectedRating >= 1) {
      openSharedSheetWithRating(sharedSelectedRating);
      return;
    }
    openSharedSheet();
  }, [openSharedSheet, openSharedSheetWithRating, sharedSelectedRating]);
  if (!isPromptVisible && !isFlowActive) {
    return null;
  }
  return (
    <>
      {isPromptVisible && showSectionDivider ? <ExperienceSectionDivider /> : null}
      {isPromptVisible ? (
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
              style={[styles.rateButton, isStarsDisabled && styles.rateButtonDisabled]}
              onPress={handleRatePress}
              disabled={isStarsDisabled}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityState={{ disabled: isStarsDisabled }}
            >
              <AppText variant="body" weight="bold" color="black">
                Rate Us
              </AppText>
            </TouchableOpacity>
          ) : null}
        </View>
      ) : null}
      <RateUsFlowHost flow={rateUsFlow} />
    </>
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
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  divider: {
    flex: 1,
    height: 1,
    borderRadius: radius.full,
  },
  dividerText: {
    color: colors.text.gray,
  },
});
