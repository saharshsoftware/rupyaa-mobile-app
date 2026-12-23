import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '../AppText';
import { RupyaaLogo } from '../RupyaaLogo';
import {
  GoToDashboardLink,
  SuccessCheckBadge,
  SuccessRateExperienceCard,
  SuccessTopGradient,
} from './successScreenShared';
import { colors, radius, spacing, typography } from '@/src/theme';
import { formatCurrency } from '@/src/utils/common-helper';

export interface DisbursalSuccessViewProps {
  userName: string;
  amount: number;
  maskedAccountNumber: string;
  onGoToDashboard: () => void;
}

export function DisbursalSuccessView({
  userName,
  amount,
  maskedAccountNumber,
  onGoToDashboard,
}: DisbursalSuccessViewProps): React.JSX.Element {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const topInset = insets.top;
  return (
    <View style={[styles.root, { paddingBottom: Math.max(insets.bottom, spacing.base) }]}>
      <SuccessTopGradient topInset={topInset} />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: topInset + spacing.sm }]}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        <View style={styles.header}>
          <RupyaaLogo size="sm" />
        </View>
        <View style={styles.successBlock}>
          <SuccessCheckBadge />
          <AppText variant="bodyLarge" weight="semiBold" color="black" style={styles.title} align="center">
            {t('Congratulations, {{name}} !', { name: userName })}
          </AppText>
          <AppText weight="bold" style={styles.amount} align="center">
            {formatCurrency(amount)}
          </AppText>
          <AppText variant="body" color="gray" style={styles.subtitle} align="center">
            has been sent to you bank account.
          </AppText>
          <View style={styles.accountPill}>
            <RupyaaLogo size="xs" style={styles.accountLogo} />
            <AppText variant="body" color="gray">
              {maskedAccountNumber}
            </AppText>
          </View>
        </View>
        <SuccessRateExperienceCard />
      </ScrollView>
      <GoToDashboardLink onPress={onGoToDashboard} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  content: {
    paddingHorizontal: spacing.base,
    paddingBottom: spacing.xl,
    gap: spacing.base,
  },
  header: {
    minHeight: 48,
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  successBlock: {
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  title: {
    lineHeight: typography.fontSize.lg * typography.lineHeight.tight,
  },
  amount: {
    marginTop: spacing.md,
    color: colors.text.black,
    fontSize: typography.fontSize['5xl'],
    lineHeight: typography.fontSize['5xl'] * typography.lineHeight.tight,
  },
  subtitle: {
    marginTop: spacing.sm,
    lineHeight: typography.fontSize.base * typography.lineHeight.tight,
  },
  accountPill: {
    marginTop: spacing.base,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.base,
    borderRadius: radius.full,
    backgroundColor: colors.background.primary,
    borderWidth: 1,
    borderColor: colors.background.cream,
  },
  accountLogo: {
    width: 18,
    height: 19,
    overflow: 'hidden',
  },
});
