import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { AppText } from '../AppText';
import { AccountMenuRow } from './AccountMenuRow';
import { accountStyles } from './accountStyles';
import { accountTheme } from './accountTheme';
import { spacing, typography } from '@/src/theme';

export interface AccountMenuItem {
  readonly id: string;
  readonly title: string;
  readonly icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
  readonly route: string;
}

export interface AccountMenuSectionProps {
  title: string;
  items: readonly AccountMenuItem[];
  onItemPress: (route: string) => void;
}

/**
 * Labeled card group of Account menu rows (Help / Preferences / About).
 */
export function AccountMenuSection({
  title,
  items,
  onItemPress,
}: AccountMenuSectionProps): React.JSX.Element | null {
  const { t } = useTranslation();
  if (items.length === 0) {
    return null;
  }
  return (
    <View style={styles.section}>
      <AppText style={styles.sectionTitle}>{t(title)}</AppText>
      <View style={[accountStyles.cardShell, styles.card]}>
        {items.map((item, index) => (
          <AccountMenuRow
            key={item.id}
            title={t(item.title)}
            icon={item.icon}
            onPress={() => onItemPress(item.route)}
            showDivider={index < items.length - 1}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    fontSize: typography.fontSize.base,
    fontFamily: typography.fontFamily.regular,
    color: accountTheme.sectionLabel,
    marginBottom: spacing.md,
  },
  card: {
    overflow: 'hidden',
  },
});
