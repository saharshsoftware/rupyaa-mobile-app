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
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Linking, Platform, StyleSheet, TouchableOpacity, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import * as StoreReview from 'expo-store-review';
import { useTranslation } from 'react-i18next';
import { AppText } from '../AppText';
import { appConfig } from '@/src/config/appConfig';
import { colors, radius, spacing, typography } from '@/src/theme';

const STAR_VALUES = [1, 2, 3, 4, 5] as const;
const STAR_ICON_SIZE = 28;
const STAR_PATH = 'M10.325 19.6292L14 17.4125L17.675 19.6583L16.7125 15.4583L19.95 12.6583L15.6917 12.2792L14 8.3125L12.3083 12.25L8.05 12.6292L11.2875 15.4583L10.325 19.6292ZM6.79583 24.5L8.69167 16.3042L2.33333 10.7917L10.7333 10.0625L14 2.33333L17.2667 10.0625L25.6667 10.7917L19.3083 16.3042L21.2042 24.5L14 20.1542L6.79583 24.5Z';
const STAR_TILE_FILLS = ['#FFF6D6', '#FFF0C4', '#FFE8AC', '#FFE29A', '#FFD56A'] as const;

function RateStarIcon(): React.JSX.Element {
  return (
    <Svg width={STAR_ICON_SIZE} height={STAR_ICON_SIZE} viewBox="0 0 28 28" fill="none">
      <Path d={STAR_PATH} fill={colors.primary.main} fillRule="evenodd" />
    </Svg>
  );
}

async function requestAppStoreReview(): Promise<void> {
  try {
    if (await StoreReview.hasAction()) {
      await StoreReview.requestReview();
      return;
    }
    const storeUrl = Platform.OS === 'ios' ? appConfig.appStoreUrl : appConfig.playStoreUrl;
    await Linking.openURL(storeUrl);
  } catch {
    // A missing store app should not crash the home card.
  }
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
  const isFilled = selectedRating === 0 || starValue <= selectedRating;
  const isChosen = selectedRating > 0 && starValue <= selectedRating;
  const backgroundColor = isFilled ? STAR_TILE_FILLS[starValue - 1] : STAR_TILE_FILLS[0];
  const hasStrongBorder = selectedRating === 0
    ? starValue === STAR_VALUES.length
    : starValue === selectedRating;
  const handlePress = (): void => {
    onSelectRating(starValue);
  };
  return (
    <TouchableOpacity
      style={[
        styles.starTile,
        { backgroundColor },
        hasStrongBorder && styles.starTileChosen,
      ]}
      onPress={handlePress}
      disabled={isDisabled}
      activeOpacity={0.85}
      accessibilityRole="button"
      accessibilityLabel={t('Rate {{count}} stars', { count: starValue })}
      accessibilityState={{ selected: isChosen, disabled: isDisabled }}
    >
      <RateStarIcon />
    </TouchableOpacity>
  );
}

export function RateExperienceCard(): React.JSX.Element {
  const [selectedRating, setSelectedRating] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isActiveRef = useRef(true);
  const isRateDisabled = selectedRating < 1 || isSubmitting;
  useEffect(() => {
    return () => {
      isActiveRef.current = false;
    };
  }, []);
  const handleSelectRating = useCallback((rating: number): void => {
    setSelectedRating(rating);
  }, []);
  const handleRatePress = useCallback((): void => {
    if (selectedRating < 1 || isSubmitting) {
      return;
    }
    setIsSubmitting(true);
    void requestAppStoreReview().finally(() => {
      if (isActiveRef.current) {
        setIsSubmitting(false);
      }
    });
  }, [isSubmitting, selectedRating]);
  return (
    <View style={styles.card}>
      <AppText variant="bodyLarge" weight="semiBold" color="black" style={styles.title}>
        Rate your Rupyaa experience
      </AppText>
      <AppText variant="captionSmall" color="gray" style={styles.subtitle}>
        Your feedback helps us serve you better
      </AppText>
      <View style={styles.starRow}>
        {STAR_VALUES.map((starValue) => (
          <StarTile
            key={starValue}
            starValue={starValue}
            selectedRating={selectedRating}
            isDisabled={isSubmitting}
            onSelectRating={handleSelectRating}
          />
        ))}
      </View>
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
    padding: spacing.base,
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
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.base,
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
