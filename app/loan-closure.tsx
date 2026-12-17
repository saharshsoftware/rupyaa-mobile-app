import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LoanClosureView } from '@/src/components/loans';
import { useGoToHomeDashboard } from '@/src/hooks/useGoToHomeDashboard';
import { colors } from '@/src/theme';

/**
 * Preview / future closed-loan stage entry.
 * Stage wiring is deferred until the backend closed stage exists.
 * No Screen/SafeArea top pad — gradient must start at the physical top.
 */
export default function LoanClosureScreen(): React.JSX.Element {
  const handleGoToDashboard = useGoToHomeDashboard();
  return (
    <View style={styles.root}>
      <LoanClosureView
        amountPaidLabel="xxxxx"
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
