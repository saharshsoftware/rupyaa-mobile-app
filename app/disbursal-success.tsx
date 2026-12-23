import React from 'react';
import { StyleSheet, View } from 'react-native';
import { DisbursalSuccessView } from '@/src/components/loans';
import { useGoToHomeDashboard } from '@/src/hooks/useGoToHomeDashboard';
import { colors } from '@/src/theme';

/**
 * Preview / future disbursal-success entry.
 * Stage wiring is deferred until the backend stage exists.
 */
export default function DisbursalSuccessScreen(): React.JSX.Element {
  const handleGoToDashboard = useGoToHomeDashboard();
  return (
    <View style={styles.root}>
      <DisbursalSuccessView
        userName="Mansi"
        amount={50000}
        maskedAccountNumber="XXXXX1234"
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
