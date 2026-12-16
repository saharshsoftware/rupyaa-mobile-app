import React, { useCallback, useState } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { AppText } from '../AppText';
import { RateStarTiles } from './RateStarTiles';
import { useRequestAppStoreReview } from '@/src/hooks/useRequestAppStoreReview';
import { colors, radius, spacing, typography } from '@/src/theme';

const DEFAULT_TITLE = 'Rate your Rupyaa experience';
const DEFAULT_SUBTITLE = 'Your feedback helps us serve you better';

export interface RateExperienceCardProps {
  title?: string;
  subtitle?: string;
  showRateButton?: boolean;
  footerHint?: string;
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
        <RateStarTiles
          selectedRating={selectedRating}
          isDisabled={isRequesting}
          onSelectRating={handleSelectRating}
        />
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
    marginTop: spacing.base,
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
