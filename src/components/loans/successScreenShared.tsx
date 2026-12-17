import React from 'react';
import { StyleSheet, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { Check } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { AppText } from '../AppText';
import {
  RateExperienceCard,
  type RateExperienceCardProps,
} from '../home/RateExperienceCard';
import { colors, spacing } from '@/src/theme';

export const SUCCESS_GRADIENT_HEIGHT = 220;

const GRADIENT_HEIGHT_RATIO = 0.32;
const BADGE_WIDTH_RATIO = 0.22;
const BADGE_MIN_SIZE = 80;
const BADGE_MAX_SIZE = 104;
const BADGE_RING_RATIO = 0.07;
const BADGE_RING_MIN = 6;
const CHECK_ICON_RATIO = 0.42;

export const SUCCESS_RATE_CARD_PROPS: RateExperienceCardProps = {
  title: 'How was your experience with Rupyaa?',
  showRateButton: false,
  footerHint: 'Tap a star to rate',
  appearance: 'success',
};

interface SuccessTopGradientProps {
  topInset: number;
}

export function SuccessTopGradient({
  topInset,
}: SuccessTopGradientProps): React.JSX.Element {
  const { height: windowHeight } = useWindowDimensions();
  const gradientHeight = Math.round(
    Math.max(windowHeight * GRADIENT_HEIGHT_RATIO, topInset + spacing['5xl']),
  );
  return (
    <LinearGradient
      colors={[colors.primary.main, colors.emi.gradientMid, colors.background.primary]}
      locations={[0, 0.32, 1]}
      style={[styles.topGradient, { height: gradientHeight }]}
      pointerEvents="none"
    />
  );
}

export function SuccessCheckBadge(): React.JSX.Element {
  const { width: screenWidth } = useWindowDimensions();
  const outerSize = Math.round(
    Math.min(BADGE_MAX_SIZE, Math.max(BADGE_MIN_SIZE, screenWidth * BADGE_WIDTH_RATIO)),
  );
  const ringWidth = Math.max(BADGE_RING_MIN, Math.round(outerSize * BADGE_RING_RATIO));
  const innerSize = outerSize - ringWidth * 2;
  const iconSize = Math.round(outerSize * CHECK_ICON_RATIO);
  return (
    <View
      style={[
        styles.checkOuter,
        {
          width: outerSize,
          height: outerSize,
          borderRadius: outerSize / 2,
        },
      ]}
    >
      <View
        style={[
          styles.checkInner,
          {
            width: innerSize,
            height: innerSize,
            borderRadius: innerSize / 2,
          },
        ]}
      >
        <Check size={iconSize} color={colors.text.inverse} strokeWidth={2.75} />
      </View>
    </View>
  );
}

export function SuccessRateExperienceCard(): React.JSX.Element {
  return <RateExperienceCard {...SUCCESS_RATE_CARD_PROPS} />;
}

interface GoToDashboardLinkProps {
  onPress: () => void;
}

export function GoToDashboardLink({
  onPress,
}: GoToDashboardLinkProps): React.JSX.Element {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.75}
      accessibilityRole="button"
      style={styles.dashboardButton}
    >
      <AppText variant="body" weight="semiBold" color="black" align="center">
        Go to Dashboard
      </AppText>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  topGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 0,
  },
  checkOuter: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
    backgroundColor: colors.text.inverse,
    // Follows the circle. elevation paints a separate dark oval on Android.
    elevation: 0,
    boxShadow: '0px 6px 10px rgba(186, 154, 78, 0.32)',
  },
  checkInner: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary.main,
  },
  dashboardButton: {
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    alignItems: 'center',
  },
});
