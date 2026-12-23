import React from 'react';
import {
  ActivityIndicator,
  Modal,
  Platform,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { X } from 'lucide-react-native';
import { AppText } from '../AppText';
import { RateStarTiles } from './RateStarTiles';
import type { RateUsThankYouVariant } from '@/src/types/rating';
import { colors, spacing } from '@/src/theme';

const CLOSE_BUTTON_SIZE = 44;

export interface RateUsThankYouModalProps {
  visible: boolean;
  variant: RateUsThankYouVariant;
  selectedRating: number;
  isRedirectingToStore: boolean;
  onClose: () => void;
}

function getStoreRedirectLabel(): string {
  return Platform.OS === 'ios'
    ? 'Taking you to the App Store...'
    : 'Taking you to Google Play...';
}

/**
 * Full-screen thank-you state after store redirect or feedback submit.
 * Store review completion is not inferred from this screen.
 */
export function RateUsThankYouModal({
  visible,
  variant,
  selectedRating,
  isRedirectingToStore,
  onClose,
}: RateUsThankYouModalProps): React.JSX.Element {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const isStoreVariant = variant === 'store';
  const statusMessage = isStoreVariant
    ? getStoreRedirectLabel()
    : 'Thank you for sharing your feedback.';
  const helperMessage = isStoreVariant
    ? 'Your rating helps others discover Rupyaa.'
    : 'Your feedback helps us serve you better';
  return (
    <Modal
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View
        style={[
          styles.container,
          {
            paddingTop: insets.top + spacing.base,
            paddingBottom: Math.max(insets.bottom, spacing.xl),
          },
        ]}
      >
        <TouchableOpacity
          onPress={onClose}
          style={[styles.closeButton, { top: insets.top + spacing.sm }]}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel={t('Close')}
        >
          <X size={22} color={colors.text.secondary} strokeWidth={2} />
        </TouchableOpacity>
        <View style={styles.content}>
          {isStoreVariant && isRedirectingToStore ? (
            <ActivityIndicator
              size="small"
              color={colors.text.secondary}
              style={styles.spinner}
            />
          ) : (
            <View style={styles.spinnerPlaceholder} />
          )}
          <AppText variant="h4" weight="bold" color="black" align="center">
            Thank you!
          </AppText>
          <View style={styles.starWrap}>
            <RateStarTiles selectedRating={selectedRating} variant="plain" isDisabled />
          </View>
          <AppText variant="caption" color="gray" align="center" style={styles.status}>
            {statusMessage}
          </AppText>
          <AppText variant="captionSmall" color="tertiary" align="center" style={styles.helper}>
            {helperMessage}
          </AppText>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
    paddingHorizontal: spacing.xl,
  },
  closeButton: {
    position: 'absolute',
    right: spacing.base,
    width: CLOSE_BUTTON_SIZE,
    height: CLOSE_BUTTON_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  spinner: {
    marginBottom: spacing.lg,
  },
  spinnerPlaceholder: {
    height: spacing.lg + spacing.base,
    marginBottom: spacing.lg,
  },
  starWrap: {
    marginTop: spacing.base,
  },
  status: {
    marginTop: spacing.base,
  },
  helper: {
    marginTop: spacing.xs,
  },
});
