import React from 'react';
import {
  Keyboard,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { X } from 'lucide-react-native';
import { AppText } from '../AppText';
import { RateStarTiles } from './RateStarTiles';
import { RATING_CONFIG } from '@/src/config/rating';
import { useKeyboardHeight } from '@/src/hooks/useKeyboardHeight';
import { useLocaleStore } from '@/src/store/useLocaleStore';
import { colors, getFieldTextStyle, radius, spacing, typography } from '@/src/theme';
import { removeEmojis } from '@/src/utils/textInput/removeEmojis';

const CLOSE_BUTTON_SIZE = 44;
const FEEDBACK_MIN_HEIGHT = 96;

export interface RateUsBottomSheetProps {
  visible: boolean;
  selectedRating: number;
  feedbackText: string;
  isSubmitting: boolean;
  submitError: string;
  onClose: () => void;
  onSelectRating: (rating: number) => void;
  onChangeFeedback: (value: string) => void;
  onSubmitFeedback: () => void;
  onRateOnStore: () => void;
}

function getStoreRateLabel(): string {
  return Platform.OS === 'ios' ? 'Rate on the App Store' : 'Rate on Google Play';
}

function getRatedSubtitle(isLowRating: boolean): string {
  if (isLowRating) {
    return 'Tell us what went wrong so we can improve';
  }
  return Platform.OS === 'ios'
    ? 'Thank you! Please share your rating on the App Store'
    : 'Thank you! Please share your rating on Play Store';
}

function getRatingTitle(isIdle: boolean, isHighRating: boolean): string {
  if (isIdle) {
    return 'How was your experience with Rupyaa?';
  }
  if (isHighRating) {
    return 'Excellent!';
  }
  return 'Sorry to hear that';
}

/**
 * Account Rate Us bottom sheet with idle, high-rating, and low-rating states.
 */
export function RateUsBottomSheet({
  visible,
  selectedRating,
  feedbackText,
  isSubmitting,
  submitError,
  onClose,
  onSelectRating,
  onChangeFeedback,
  onSubmitFeedback,
  onRateOnStore,
}: RateUsBottomSheetProps): React.JSX.Element {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const language = useLocaleStore((state) => state.language);
  const keyboardHeight = useKeyboardHeight(visible);
  const isKeyboardVisible = keyboardHeight > 0;
  const bottomPadding = isKeyboardVisible
    ? spacing.base
    : Math.max(insets.bottom, spacing.base);
  const isIdle = selectedRating === 0;
  const isHighRating = selectedRating >= RATING_CONFIG.highRatingMin;
  const isLowRating =
    selectedRating >= RATING_CONFIG.minRating && selectedRating < RATING_CONFIG.highRatingMin;
  const hasFeedback = feedbackText.trim().length > 0;
  const title: string = getRatingTitle(isIdle, isHighRating);
  const idleSubtitle = 'Your feedback helps us serve you better';
  const ratedSubtitle = getRatedSubtitle(isLowRating);
  const actionLabel: string = isLowRating ? 'Submit' : getStoreRateLabel();
  const isActionDisabled = isSubmitting || (isLowRating && !hasFeedback);
  const handleFeedbackChange = (value: string): void => {
    onChangeFeedback(removeEmojis(value));
  };
  const handleActionPress = (): void => {
    if (isLowRating) {
      onSubmitFeedback();
      return;
    }
    onRateOnStore();
  };
  const handleClose = (): void => {
    Keyboard.dismiss();
    onClose();
  };
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={handleClose}
    >
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={handleClose}
      >
        <View
          style={[
            styles.keyboardAvoiding,
            { paddingBottom: isKeyboardVisible ? keyboardHeight : 0 },
          ]}
        >
          <TouchableOpacity
            style={[styles.sheet, { paddingBottom: bottomPadding }]}
            activeOpacity={1}
            onPress={(event) => event.stopPropagation()}
          >
            <TouchableOpacity
              onPress={handleClose}
              style={styles.closeButton}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel={t('Close')}
            >
              <X size={22} color={colors.text.secondary} strokeWidth={2} />
            </TouchableOpacity>
            <ScrollView
              keyboardShouldPersistTaps="handled"
              bounces={false}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.sheetContent}
            >
              <AppText variant="bodyLarge" weight="bold" color="black" align="center" style={styles.title}>
                {title}
              </AppText>
              {isIdle ? (
                <AppText variant="captionSmall" color="gray" align="center" style={styles.subtitle}>
                  {idleSubtitle}
                </AppText>
              ) : null}
              <View style={styles.starWrap}>
                <RateStarTiles
                  selectedRating={selectedRating}
                  isDisabled={isSubmitting}
                  variant={isHighRating ? 'plain' : 'tiles'}
                  onSelectRating={onSelectRating}
                />
              </View>
              {isIdle ? (
                <AppText variant="captionSmall" color="tertiary" align="center" style={styles.helper}>
                  Tap a star to rate
                </AppText>
              ) : (
                <AppText variant="captionSmall" color="gray" align="center" style={styles.ratedHint}>
                  {ratedSubtitle}
                </AppText>
              )}
              {isLowRating ? (
                <View style={styles.feedbackWrap}>
                  <TextInput
                    value={feedbackText}
                    onChangeText={handleFeedbackChange}
                    multiline
                    maxLength={RATING_CONFIG.feedbackMaxLength}
                    editable={!isSubmitting}
                    textAlignVertical="top"
                    blurOnSubmit={false}
                    style={[styles.feedbackInput, getFieldTextStyle(language)]}
                    accessibilityLabel={t('Share your experience with Rupyaa')}
                  />
                  <AppText variant="captionExtraSmall" color="tertiary" align="right" style={styles.counter}>
                    {`${feedbackText.length}/${RATING_CONFIG.feedbackMaxLength}`}
                  </AppText>
                </View>
              ) : null}
              {submitError.length > 0 ? (
                <AppText variant="captionSmall" color="error" align="center" style={styles.error}>
                  {submitError}
                </AppText>
              ) : null}
              {!isIdle ? (
                <TouchableOpacity
                  style={[styles.actionButton, isActionDisabled && styles.actionButtonDisabled]}
                  onPress={handleActionPress}
                  disabled={isActionDisabled}
                  activeOpacity={0.85}
                  accessibilityRole="button"
                  accessibilityState={{ disabled: isActionDisabled }}
                >
                  <AppText variant="body" weight="bold" color="black">
                    {actionLabel}
                  </AppText>
                </TouchableOpacity>
              ) : null}
            </ScrollView>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  keyboardAvoiding: {
    flex: 1,
    width: '100%',
    justifyContent: 'flex-end',
  },
  sheet: {
    width: '100%',
    maxHeight: '92%',
    backgroundColor: colors.background.primary,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
  },
  closeButton: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    width: CLOSE_BUTTON_SIZE,
    height: CLOSE_BUTTON_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  sheetContent: {
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
  },
  title: {
    paddingHorizontal: spacing.xl,
    lineHeight: typography.fontSize.lg * typography.lineHeight.tight,
  },
  subtitle: {
    marginTop: spacing.xs,
    paddingHorizontal: spacing.sm,
  },
  starWrap: {
    marginTop: spacing.lg,
  },
  helper: {
    marginTop: spacing.md,
  },
  ratedHint: {
    marginTop: spacing.md,
  },
  feedbackWrap: {
    marginTop: spacing.base,
    borderWidth: 1,
    borderColor: colors.border.light,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    backgroundColor: colors.background.primary,
  },
  feedbackInput: {
    minHeight: FEEDBACK_MIN_HEIGHT,
    padding: 0,
    color: colors.text.primary,
  },
  counter: {
    marginTop: spacing.xs,
  },
  error: {
    marginTop: spacing.sm,
  },
  actionButton: {
    height: spacing['4xl'],
    marginTop: spacing.base,
    borderRadius: radius.md,
    backgroundColor: colors.primary.main,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionButtonDisabled: {
    opacity: 0.5,
  },
});
