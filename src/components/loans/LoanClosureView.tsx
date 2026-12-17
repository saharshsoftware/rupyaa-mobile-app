import React from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '../AppText';
import { LoanDetailRow } from './LoanDetailSection';
import {
  GoToDashboardLink,
  SuccessCheckBadge,
  SuccessRateExperienceCard,
  SuccessTopGradient,
} from './successScreenShared';
import { colors, radius, shadows, spacing, typography } from '@/src/theme';

const HEADER_TOP_RATIO = 0.105;
// Poppins Bold width of the default closure title, measured per 1px of font size.
const TITLE_WIDTH_PER_PIXEL = 16.61;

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
  const { height: windowHeight, width: screenWidth } = useWindowDimensions();
  const hasRemainingAmount =
    remainingAmountLabel != null && remainingAmountLabel.length > 0;
  const topInset = insets.top;
  const topPadding = Math.max(topInset + spacing.md, Math.round(windowHeight * HEADER_TOP_RATIO));
  const availableTitleWidth = screenWidth - spacing.base * 2;
  const fittedTitleSize = Math.floor(availableTitleWidth / TITLE_WIDTH_PER_PIXEL);
  const titleSize = Math.min(
    typography.fontSize.xl,
    Math.max(typography.fontSize.lg, fittedTitleSize),
  );
  return (
    <View
      style={[
        styles.root,
        { paddingBottom: Math.max(insets.bottom, spacing.base) },
      ]}
    >
      {showTopGradient ? <SuccessTopGradient topInset={topInset} /> : null}
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: topPadding }]}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        <View style={styles.successBlock}>
          <SuccessCheckBadge />
          <AppText
            weight="bold"
            color="black"
            align="center"
            style={[
              styles.title,
              {
                fontSize: titleSize,
                lineHeight: titleSize * typography.lineHeight.tight,
              },
            ]}
          >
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
    paddingHorizontal: spacing.base,
    paddingBottom: spacing.xl,
    gap: spacing.xl,
  },
  successBlock: {
    alignItems: 'center',
  },
  title: {
    fontSize: typography.fontSize.xl,
    lineHeight: typography.fontSize.xl * typography.lineHeight.tight,
  },
  subtitle: {
    marginTop: spacing.md,
    lineHeight: typography.fontSize.base * typography.lineHeight.normal,
  },
  detailsCard: {
    backgroundColor: colors.background.primary,
    borderWidth: 1,
    borderColor: colors.border.light,
    borderRadius: radius['2xl'],
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
    ...shadows.sm,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 1,
  },
  detailRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
    marginBottom: 0,
    paddingVertical: spacing.base,
  },
  detailRowLast: {
    marginBottom: 0,
    paddingVertical: spacing.base,
  },
});
