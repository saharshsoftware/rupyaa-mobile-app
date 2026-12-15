import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LoanClosureView } from '@/src/components/loans';
import { useGoToHomeDashboard } from '@/src/hooks/useGoToHomeDashboard';
import { colors } from '@/src/theme';

/**
 * Preview / future EMI repayment-success entry.
 * Reuses LoanClosureView (no remaining amount) — same layout as payment-success.
 * No Screen/SafeArea top pad — gradient must start at the physical top.
 */
export default function EmiRepaymentSuccessScreen(): React.JSX.Element {
  const handleGoToDashboard = useGoToHomeDashboard();
  return (
    <View style={styles.root}>
      <LoanClosureView
        title="EMI Repayment successful !"
        amountPaidLabel="₹XXX"
        dateLabel="XXXXX"
        loanIdLabel="#2N4CM1Z"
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
