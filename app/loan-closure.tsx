import React from 'react';
import { StyleSheet } from 'react-native';
import { Screen } from '@/src/components';
import { LoanClosureView } from '@/src/components/loans';
import { useGoToHomeDashboard } from '@/src/hooks/useGoToHomeDashboard';
import { colors } from '@/src/theme';

/**
 * Preview / future closed-loan stage entry.
 * Stage wiring is deferred until the backend closed stage exists.
 */
export default function LoanClosureScreen(): React.JSX.Element {
  const handleGoToDashboard = useGoToHomeDashboard();
  return (
    <Screen scroll={false} style={styles.screen} contentContainerStyle={styles.content} edges={['top', 'bottom']}>
      <LoanClosureView
        amountPaidLabel="xxxxx"
        dateLabel="xxx"
        loanIdLabel="xxxx"
        onGoToDashboard={handleGoToDashboard}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.background.primary,
  },
  content: {
    flex: 1,
  },
});
