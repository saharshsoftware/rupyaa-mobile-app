import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LoanClosureView } from '@/src/components/loans';
import { useGoToHomeDashboard } from '@/src/hooks/useGoToHomeDashboard';
import { colors } from '@/src/theme';

/**
 * Preview / future payment-success entry.
 * Reuses LoanClosureView with payment copy and remaining amount.
 * No Screen/SafeArea top pad — gradient must start at the physical top.
 */
export default function PaymentSuccessScreen(): React.JSX.Element {
  const handleGoToDashboard = useGoToHomeDashboard();
  return (
    <View style={styles.root}>
      <LoanClosureView
        title="Payment Successful !"
        amountPaidLabel="xxxxx"
        remainingAmountLabel="xxxx"
        dateLabel="xxx"
        loanIdLabel="xxxx"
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
