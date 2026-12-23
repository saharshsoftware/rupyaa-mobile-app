import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { LoanClosureView } from '@/src/components/loans';
import { useGoToHomeDashboard } from '@/src/hooks/useGoToHomeDashboard';
import { colors } from '@/src/theme';
import { formatCurrency } from '@/src/utils/common-helper';
import { formatLoanDate } from '@/src/utils/loan-formatters';

const EMI_REPAYMENT_TITLE = 'EMI Repayment successful !';
const PLACEHOLDER_AMOUNT_PAID = '₹XXX';
const PLACEHOLDER_DATE = 'XXXXX';
const PLACEHOLDER_LOAN_ID = '#2N4CM1Z';

type EmiRepaymentSuccessParams = {
  amountPaid?: string;
  paidAt?: string;
  loanId?: string;
};

function readParam(value: string | string[] | undefined): string {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw?.trim() ?? '';
}

function formatAmountLabel(raw: string): string {
  if (!raw) {
    return PLACEHOLDER_AMOUNT_PAID;
  }
  const amount = Number(raw);
  if (!Number.isFinite(amount)) {
    return PLACEHOLDER_AMOUNT_PAID;
  }
  return formatCurrency(amount);
}

function formatPaidAtLabel(raw: string): string {
  if (!raw) {
    return PLACEHOLDER_DATE;
  }
  const formatted = formatLoanDate(raw);
  return formatted === 'Invalid Date' ? PLACEHOLDER_DATE : formatted;
}

function formatLoanIdLabel(raw: string): string {
  if (!raw) {
    return PLACEHOLDER_LOAN_ID;
  }
  return raw.startsWith('#') ? raw : `#${raw}`;
}

/**
 * Shown after an EMI installment when the loan is still open.
 * Missing params keep the preview placeholders.
 */
export default function EmiRepaymentSuccessScreen(): React.JSX.Element {
  const params = useLocalSearchParams<EmiRepaymentSuccessParams>();
  const handleGoToDashboard = useGoToHomeDashboard();
  const amountPaidLabel = formatAmountLabel(readParam(params.amountPaid));
  const dateLabel = formatPaidAtLabel(readParam(params.paidAt));
  const loanIdLabel = formatLoanIdLabel(readParam(params.loanId));
  return (
    <View style={styles.root}>
      <LoanClosureView
        title={EMI_REPAYMENT_TITLE}
        amountPaidLabel={amountPaidLabel}
        dateLabel={dateLabel}
        loanIdLabel={loanIdLabel}
        showTopGradient
        onGoToDashboard={handleGoToDashboard}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
});
