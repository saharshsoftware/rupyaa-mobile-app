import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Star } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { ArrowRight01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { AppText } from '../AppText';
import { RateUsBottomSheet } from './RateUsBottomSheet';
import { RateUsThankYouModal } from './RateUsThankYouModal';
import { accountStyles } from '../account/accountStyles';
import { accountTheme } from '../account/accountTheme';
import { useRateUsFlow } from '@/src/hooks/useRateUsFlow';
import { colors, spacing, typography } from '@/src/theme';

const ICON_SIZE = 18;

/**
 * Account-screen Rate us row. Opens the rating bottom sheet and thank-you flow.
 */
export function RateUsAccountCard(): React.JSX.Element {
  const { t } = useTranslation();
  const {
    isSheetVisible,
    thankYouVariant,
    selectedRating,
    feedbackText,
    isSubmitting,
    isRedirectingToStore,
    submitError,
    openSheet,
    closeSheet,
    closeThankYou,
    selectRating,
    changeFeedback,
    submitFeedback,
    rateOnStore,
  } = useRateUsFlow();
  const isThankYouVisible = thankYouVariant != null;
  const thankYouMode = thankYouVariant ?? 'store';
  return (
    <>
      <TouchableOpacity
        style={[accountStyles.cardShell, styles.card]}
        onPress={openSheet}
        activeOpacity={0.7}
        accessibilityRole="button"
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
      <RateUsBottomSheet
        visible={isSheetVisible}
        selectedRating={selectedRating}
        feedbackText={feedbackText}
        isSubmitting={isSubmitting}
        submitError={submitError}
        onClose={closeSheet}
        onSelectRating={selectRating}
        onChangeFeedback={changeFeedback}
        onSubmitFeedback={submitFeedback}
        onRateOnStore={rateOnStore}
      />
      <RateUsThankYouModal
        visible={isThankYouVisible}
        variant={thankYouMode}
        selectedRating={selectedRating}
        isRedirectingToStore={isRedirectingToStore}
        onClose={closeThankYou}
      />
    </>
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
