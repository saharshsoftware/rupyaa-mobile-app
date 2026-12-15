import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Check } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { AppText } from '../AppText';
import {
  RateExperienceCard,
  type RateExperienceCardProps,
} from '../home/RateExperienceCard';
import { colors, radius, spacing } from '@/src/theme';

export const SUCCESS_GRADIENT_HEIGHT = 220;

export const SUCCESS_RATE_CARD_PROPS: RateExperienceCardProps = {
  title: 'How was your experience with Rupyaa?',
  showRateButton: false,
  footerHint: 'Tap a star to rate',
};

interface SuccessTopGradientProps {
  topInset: number;
}

export function SuccessTopGradient({
  topInset,
}: SuccessTopGradientProps): React.JSX.Element {
  return (
    <LinearGradient
      colors={[colors.primary.main, 'rgba(254, 197, 48, 0.35)', colors.background.primary]}
      locations={[0, 0.45, 1]}
      style={[styles.topGradient, { height: SUCCESS_GRADIENT_HEIGHT + topInset }]}
      pointerEvents="none"
    />
  );
}

export function SuccessCheckBadge(): React.JSX.Element {
  return (
    <View style={styles.checkCircle}>
      <Check size={40} color={colors.text.black} strokeWidth={3} />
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
      <AppText variant="caption" color="black" align="center">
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
  checkCircle: {
    width: 80,
    height: 80,
    borderRadius: radius.full,
    backgroundColor: colors.primary.main,
    borderWidth: 5,
    borderColor: colors.text.black,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.base,
    shadowColor: colors.text.black,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 4,
  },
  dashboardButton: {
    paddingVertical: spacing.base,
    alignItems: 'center',
  },
});
