import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '../AppText';
import { LoanDetailRow } from './LoanDetailSection';
import {
  GoToDashboardLink,
  SuccessCheckBadge,
  SuccessRateExperienceCard,
  SuccessTopGradient,
} from './successScreenShared';
import { colors, radius, spacing, typography } from '@/src/theme';

const DEFAULT_TITLE = 'Your loan is successfully closed!';

export interface LoanClosureViewProps {
  title?: string;
  amountPaidLabel: string;
  dateLabel: string;
  loanIdLabel: string;
  remainingAmountLabel?: string;
  showTopGradient?: boolean;
  onGoToDashboard: () => void;
}

export function LoanClosureView({
  title = DEFAULT_TITLE,
  amountPaidLabel,
  dateLabel,
  loanIdLabel,
  remainingAmountLabel,
  showTopGradient = false,
  onGoToDashboard,
}: LoanClosureViewProps): React.JSX.Element {
  const insets = useSafeAreaInsets();
  const hasRemainingAmount =
    remainingAmountLabel != null && remainingAmountLabel.length > 0;
  const topInset = insets.top;
  return (
    <View
      style={[
        styles.root,
        { paddingBottom: Math.max(insets.bottom, spacing.base) },
      ]}
    >
      {showTopGradient ? <SuccessTopGradient topInset={topInset} /> : null}
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: topInset }]}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        <View style={styles.successBlock}>
          <SuccessCheckBadge />
          <AppText variant="bodyLarge" weight="semiBold" color="black" style={styles.title} align="center">
            {title}
          </AppText>
          <AppText variant="body" color="gray" style={styles.subtitle} align="center">
            Thank you for choosing Rupyaa.
          </AppText>
        </View>
        <SuccessRateExperienceCard />
        <View style={styles.detailsCard}>
          <LoanDetailRow
            label="Amount Paid"
            value={amountPaidLabel}
            style={styles.detailRowBorder}
          />
          {hasRemainingAmount ? (
            <LoanDetailRow
              label="Remaining Amount"
              value={remainingAmountLabel}
              style={styles.detailRowBorder}
            />
          ) : null}
          <LoanDetailRow
            label="Date"
            value={dateLabel}
            style={styles.detailRowBorder}
          />
          <LoanDetailRow label="Loan ID" value={loanIdLabel} style={styles.detailRowLast} />
        </View>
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
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.base,
    paddingBottom: spacing.xl,
    gap: spacing.base,
  },
  successBlock: {
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  title: {
    lineHeight: typography.fontSize.lg * typography.lineHeight.tight,
  },
  subtitle: {
    marginTop: spacing.sm,
    lineHeight: typography.fontSize.base * typography.lineHeight.tight,
  },
  detailsCard: {
    backgroundColor: colors.background.primary,
    borderWidth: 1,
    borderColor: colors.border.light,
    borderRadius: radius.xl,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    shadowColor: colors.text.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 1,
    elevation: 1,
  },
  detailRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
    marginBottom: 0,
    paddingVertical: spacing.md,
  },
  detailRowLast: {
    marginBottom: 0,
    paddingVertical: spacing.md,
  },
});
