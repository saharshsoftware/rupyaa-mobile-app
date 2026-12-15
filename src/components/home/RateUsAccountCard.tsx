import React, { useState } from 'react';
import { Modal, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Star } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowRight01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { AppText } from '../AppText';
import { RateExperienceCard } from './RateExperienceCard';
import { accountStyles } from '../account/accountStyles';
import { accountTheme } from '../account/accountTheme';
import { colors, radius, spacing, typography } from '@/src/theme';

const ICON_SIZE = 18;
const DRAG_HANDLE_WIDTH = 40;
const DRAG_HANDLE_HEIGHT = 4;

/**
 * Account-screen Rate us row (Figma Profile section).
 * Opens a bottom sheet with RateExperienceCard (slide up).
 */
export function RateUsAccountCard(): React.JSX.Element {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const [isSheetVisible, setIsSheetVisible] = useState(false);
  const bottomPadding = Math.max(insets.bottom, spacing.base);
  const handleOpenSheet = (): void => {
    setIsSheetVisible(true);
  };
  const handleCloseSheet = (): void => {
    setIsSheetVisible(false);
  };
  return (
    <>
      <TouchableOpacity
        style={[accountStyles.cardShell, styles.card]}
        onPress={handleOpenSheet}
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
      <Modal
        visible={isSheetVisible}
        transparent
        animationType="slide"
        statusBarTranslucent
        onRequestClose={handleCloseSheet}
      >
        <TouchableOpacity
          style={styles.overlay}
          activeOpacity={1}
          onPress={handleCloseSheet}
        >
          <TouchableOpacity
            style={[styles.sheet, { paddingBottom: bottomPadding }]}
            activeOpacity={1}
            onPress={(event) => event.stopPropagation()}
          >
            <View style={styles.dragHandle} />
            <RateExperienceCard />
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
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
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  sheet: {
    width: '100%',
    backgroundColor: colors.background.primary,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.base,
    paddingTop: spacing.md,
  },
  dragHandle: {
    alignSelf: 'center',
    width: DRAG_HANDLE_WIDTH,
    height: DRAG_HANDLE_HEIGHT,
    borderRadius: radius.full,
    backgroundColor: colors.border.light,
    marginBottom: spacing.base,
  },
});
