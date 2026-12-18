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
const LOAN_CLOSED_TITLE = 'Your loan is successfully closed!';
const PAYMENT_SUCCESS_TITLE = 'Payment Successful !';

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

/** Remaining of 0 means the loan is fully closed. A missing value stays on the payment preview. */
function isLoanClosedAfterPayment(remainingRaw: string): boolean {
  if (remainingRaw.length === 0) {
    return false;
  }
  const remainingAmount = Number(remainingRaw);
  return Number.isFinite(remainingAmount) && remainingAmount <= 0;
}

/**
 * One success screen for checkout.
 * Remaining balance of 0 shows the loan-closed layout.
 * A positive balance shows Payment Successful with the remaining amount.
 * Missing params keep the payment-success preview placeholders.
 */
export default function PaymentSuccessScreen(): React.JSX.Element {
  const params = useLocalSearchParams<PaymentSuccessParams>();
  const handleGoToDashboard = useGoToHomeDashboard();
  const remainingRaw = readParam(params.remainingAmount);
  const isLoanClosed = isLoanClosedAfterPayment(remainingRaw);
  const amountPaidLabel = formatAmountLabel(
    readParam(params.amountPaid),
    PLACEHOLDER_AMOUNT_PAID,
  );
  const remainingAmountLabel = isLoanClosed
    ? undefined
    : formatAmountLabel(remainingRaw, PLACEHOLDER_REMAINING_AMOUNT);
  const dateLabel = formatPaidAtLabel(readParam(params.paidAt));
  const loanIdLabel = formatLoanIdLabel(readParam(params.loanId));
  return (
    <View style={styles.root}>
      <LoanClosureView
        title={isLoanClosed ? LOAN_CLOSED_TITLE : PAYMENT_SUCCESS_TITLE}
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
