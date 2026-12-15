import React from 'react';
import { ActivityIndicator, StyleSheet, TouchableOpacity, View } from 'react-native';
import { LogOut } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { ArrowRight01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { AppText } from '../AppText';
import { accountStyles } from './accountStyles';
import { accountTheme } from './accountTheme';
import { colors, spacing, typography } from '@/src/theme';

const ICON_SIZE = 16;

export interface AccountLogoutRowProps {
  onPress: () => void;
  isLoading?: boolean;
}

/**
 * Logout action row — same chrome as Account menu rows, danger styling.
 */
export function AccountLogoutRow({
  onPress,
  isLoading = false,
}: AccountLogoutRowProps): React.JSX.Element {
  const { t } = useTranslation();
  return (
    <TouchableOpacity
      style={[accountStyles.cardShell, accountStyles.menuRow, styles.row]}
      onPress={onPress}
      activeOpacity={0.7}
      disabled={isLoading}
      accessibilityRole="button"
      accessibilityState={{ disabled: isLoading }}
    >
      <View style={[accountStyles.iconWell, accountStyles.iconWellDanger]}>
        {isLoading ? (
          <ActivityIndicator size="small" color={accountTheme.logoutRed} />
        ) : (
          <LogOut size={ICON_SIZE} color={accountTheme.logoutRed} strokeWidth={2} />
        )}
      </View>
      <AppText style={styles.title}>{t('Logout')}</AppText>
      <HugeiconsIcon icon={ArrowRight01Icon} size={18} color={colors.text.tertiary} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    marginBottom: spacing.lg,
  },
  title: {
    flex: 1,
    fontSize: 15,
    fontFamily: typography.fontFamily.medium,
    color: accountTheme.logoutRed,
  },
});
