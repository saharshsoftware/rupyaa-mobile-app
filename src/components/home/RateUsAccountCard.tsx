import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Star } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { ArrowRight01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { AppText } from '../AppText';
import { accountStyles } from '../account/accountStyles';
import { accountTheme } from '../account/accountTheme';
import { useRequestAppStoreReview } from '@/src/hooks/useRequestAppStoreReview';
import { colors, spacing, typography } from '@/src/theme';

const ICON_SIZE = 18;

/**
 * Account-screen Rate us row (Figma Profile section).
 * Opens the same store-review flow as RateExperienceCard.
 */
export function RateUsAccountCard(): React.JSX.Element {
  const { t } = useTranslation();
  const { isRequesting, requestReview } = useRequestAppStoreReview();
  return (
    <TouchableOpacity
      style={[accountStyles.cardShell, styles.card]}
      onPress={requestReview}
      activeOpacity={0.7}
      disabled={isRequesting}
      accessibilityRole="button"
      accessibilityState={{ disabled: isRequesting }}
    >
      <View style={styles.row}>
        <View style={[accountStyles.iconWell, accountStyles.iconWellPrimary]}>
          <Star
            size={ICON_SIZE}
            color={colors.background.cream}
            fill={colors.background.cream}
            strokeWidth={0}
          />
        </View>
        <View style={styles.text}>
          <AppText style={styles.title}>{t('Rate us')}</AppText>
          <AppText style={styles.subtitle}>
            {t('Share your experience with Rupyaa')}
          </AppText>
        </View>
        <HugeiconsIcon icon={ArrowRight01Icon} size={18} color={colors.text.tertiary} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: spacing.xl,
    paddingHorizontal: spacing.base,
    height: 77,
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  text: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    fontSize: 15,
    fontFamily: typography.fontFamily.bold,
    color: colors.text.black,
  },
  subtitle: {
    marginTop: 4,
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.regular,
    color: accountTheme.rateSubtitle,
  },
});
