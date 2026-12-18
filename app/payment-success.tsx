import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { LoanClosureView } from '@/src/components/loans';
import { useGoToHomeDashboard } from '@/src/hooks/useGoToHomeDashboard';
import { colors } from '@/src/theme';
import { formatCurrency } from '@/src/utils/common-helper';
import { formatLoanDate } from '@/src/utils/loan-formatters';

const PLACEHOLDER_AMOUNT_PAID = 'xxxxx';
const PLACEHOLDER_REMAINING_AMOUNT = 'xxxx';
const PLACEHOLDER_DATE = 'xxx';
const PLACEHOLDER_LOAN_ID = 'xxxx';

type PaymentSuccessParams = {
  amountPaid?: string;
  remainingAmount?: string;
  paidAt?: string;
  loanId?: string;
};

function readParam(value: string | string[] | undefined): string {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw?.trim() ?? '';
}

function formatAmountLabel(raw: string, placeholder: string): string {
  if (!raw) {
    return placeholder;
  }
  const amount = Number(raw);
  if (!Number.isFinite(amount)) {
    return placeholder;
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
 * Payment success after checkout. Reads amount, remaining balance, date, and loan id
 * from the route. Missing params keep the preview placeholders.
 */
export default function PaymentSuccessScreen(): React.JSX.Element {
  const params = useLocalSearchParams<PaymentSuccessParams>();
  const handleGoToDashboard = useGoToHomeDashboard();
  const amountPaidLabel = formatAmountLabel(
    readParam(params.amountPaid),
    PLACEHOLDER_AMOUNT_PAID,
  );
  const remainingAmountLabel = formatAmountLabel(
    readParam(params.remainingAmount),
    PLACEHOLDER_REMAINING_AMOUNT,
  );
  const dateLabel = formatPaidAtLabel(readParam(params.paidAt));
  const loanIdLabel = formatLoanIdLabel(readParam(params.loanId));
  return (
    <View style={styles.root}>
      <LoanClosureView
        title="Payment Successful !"
        amountPaidLabel={amountPaidLabel}
        remainingAmountLabel={remainingAmountLabel}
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
