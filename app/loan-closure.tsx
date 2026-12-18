import React from 'react';
import { Redirect } from 'expo-router';

/**
 * Closed-loan preview. Both layouts are rendered by the payment success screen:
 * remaining balance 0 is loan closed, a positive balance is payment success.
 */
export default function LoanClosureScreen(): React.JSX.Element {
  return (
    <Redirect
      href={{
        pathname: '/payment-success',
        params: { remainingAmount: '0' },
      }}
    />
  );
}
