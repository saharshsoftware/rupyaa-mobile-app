import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { router } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Screen, Header, AppText, ZapcashLoading } from '@/src/components';
import {
  ActiveLoanRepaymentEmptyState,
  EmiPaymentContent,
  PaymentCard,
} from '@/src/components/loans';
import { colors, spacing } from '@/src/theme';
import { useGetExistingActiveLoanWithPaidRedirect } from '@/src/services/loans';
import { useCreatePaymentOrder, openSdkPaymentCheckout } from '@/src/services/payment';
import { fetchAndStoreAppConfig } from '@/src/hooks/useExternalAppConfig';
import { pollPaymentStatus } from '@/src/utils/pollPaymentStatus';
import { getEmiRemainingAmount, isEmiLoan } from '@/src/utils/loan-helpers';
import { REACT_QUERY_KEYS, VERIFY_PAYMENT_MESSAGE } from '@/src/constants/data';

/**
 * Dedicated Make Payment screen. Fetches active loan and shows PaymentCard.
 * CTA creates payment order and opens SDK checkout (Cashfree or Razorpay).
 * On success, an open EMI loan opens the EMI repayment screen.
 * A closed balance, foreclosure, or non-EMI payment opens the payment success screen.
 */
export default function PaymentScreen() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const activeLoanQuery = useGetExistingActiveLoanWithPaidRedirect();
  const createPaymentOrderMutation = useCreatePaymentOrder();
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [customAmountResetKey, setCustomAmountResetKey] = useState(0);
  const [isVerifyingPayment, setIsVerifyingPayment] = useState(false);
  const verifyAbortRef = useRef<AbortController | null>(null);

  // Abort in-flight order-status polling if user leaves the screen (avoids setState after unmount).
  useEffect(() => {
    return () => {
      verifyAbortRef.current?.abort();
    };
  }, []);

  // Reset custom amount input when user comes back to the payment screen (e.g. after checkout or navigation)
  useFocusEffect(
    useCallback(() => {
      setCustomAmountResetKey((k) => k + 1);
    }, [])
  );

  const loan = activeLoanQuery.data?.loan ?? null;
  const isEmi = isEmiLoan(loan);
  const paymentLeft = isEmi ? getEmiRemainingAmount(loan) : loan?.amountDue ?? 0;
  const isLoading =
    activeLoanQuery.isPending ||
    activeLoanQuery.shouldRedirectToHome ||
    (activeLoanQuery.isFetching && activeLoanQuery.data == null);
  const error = activeLoanQuery.error;

  const handlePaymentPress = useCallback(async (amount: number) => {
    if (!loan?._id) return;
    setPaymentError(null);
    try {
      await fetchAndStoreAppConfig();
      const data = await createPaymentOrderMutation.mutateAsync({
        loanId: loan._id,
        amount,
        paymentGateway: activeLoanQuery.data?.paymentGateway,
      });
      openSdkPaymentCheckout({
        data,
        amountRupees: amount,
        paymentGateway: activeLoanQuery.data?.paymentGateway,
        callbacks: {
          onVerify: async (orderId: string) => {
            const controller = new AbortController();
            verifyAbortRef.current = controller;
            setIsVerifyingPayment(true);
            let didSucceed = false;
            try {
              const finalStatus = await pollPaymentStatus(orderId, controller.signal);
              if (finalStatus === 'SUCCESS') {
                didSucceed = true;
              } else {
                setPaymentError('Payment failed. Please try again.');
              }
            } catch (e) {
              if (e instanceof Error && e.name === 'AbortError') {
                return;
              }
              const message =
                e instanceof Error
                  ? e.message
                  : 'Could not verify payment status. Please check your payment app.';
              setPaymentError(message);
            } finally {
              setIsVerifyingPayment(false);
            }
            if (!didSucceed) {
              return;
            }
            const remainingAmount = Math.max(0, paymentLeft - amount);
            const applicationNumber = loan.applicationNumber?.trim() ?? '';
            const loanId = applicationNumber || loan._id.slice(-7);
            const isOpenEmiRepayment = isEmi && remainingAmount > 0;
            void queryClient.invalidateQueries({
              queryKey: REACT_QUERY_KEYS.EXISTING_ACTIVE_LOAN,
            });
            router.replace({
              pathname: isOpenEmiRepayment ? '/emi-repayment-success' : '/payment-success',
              params: {
                amountPaid: String(amount),
                remainingAmount: String(remainingAmount),
                paidAt: new Date().toISOString(),
                loanId,
              },
            });
          },
          onError: (message: string) => {
            setPaymentError(message);
          },
        },
      });
    } catch (e) {
      const message =
        e instanceof Error ? e.message : 'Something went wrong. Please try again.';
      setPaymentError(message);
    }
  }, [
    isEmi,
    loan,
    paymentLeft,
    queryClient,
    activeLoanQuery.data?.paymentGateway,
    createPaymentOrderMutation.mutateAsync,
  ]);

  if (isLoading) {
    return (
      <Screen scroll={false} edges={['top', 'bottom']}>
        <Header title={t(isEmi ? 'Payment Option' : 'Make Payment')} showBack onBackPress={() => router.back()} />
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary.main} />
          <AppText variant="body" style={styles.message}>
            Loading your loan...
          </AppText>
        </View>
      </Screen>
    );
  }

  if (error) {
    return (
      <Screen scroll={false} edges={['top', 'bottom']}>
        <Header title={t(isEmi ? 'Payment Option' : 'Make Payment')} showBack onBackPress={() => router.back()} />
        <View style={styles.centered}>
          <AppText variant="body" color="error" style={styles.message}>
            {error instanceof Error ? error.message : 'Failed to load loan.'}
          </AppText>
        </View>
      </Screen>
    );
  }

  if (!loan) {
    return (
      <Screen scroll={false} edges={['top', 'bottom']}>
        <Header title={t(isEmi ? 'Payment Option' : 'Make Payment')} showBack onBackPress={() => router.back()} />
        <ActiveLoanRepaymentEmptyState activeLoanData={activeLoanQuery.data} />
      </Screen>
    );
  }

  const paymentContent = isEmi ? (
    <EmiPaymentContent
      loan={loan}
      onPayPress={handlePaymentPress}
      onForeclosePress={() => router.push('/offercard/foreclosuer')}
      ctaLoading={createPaymentOrderMutation.isPending || isVerifyingPayment}
      ctaError={paymentError}
    />
  ) : (
    <PaymentCard loan={loan} onPaymentPress={handlePaymentPress}
      ctaLoading={createPaymentOrderMutation.isPending || isVerifyingPayment}
      ctaError={paymentError} resetCustomAmountKey={customAmountResetKey} />
  );

  return (
    <Screen scroll={false} edges={['top', 'bottom']} style={isEmi ? styles.plainScreen : undefined}>
      <Header title={t(isEmi ? 'Payment Option' : 'Make Payment')} showBack onBackPress={() => router.back()} />
      {isVerifyingPayment ? (
        <View style={styles.centered}>
          <ZapcashLoading visible={true} title={VERIFY_PAYMENT_MESSAGE.TITLE} message={VERIFY_PAYMENT_MESSAGE.MESSAGE} />
        </View>
      ) : (
        <View style={[styles.cardWrap, isEmi ? styles.emiCardWrap : null]}>
          {paymentContent}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  plainScreen: {
    backgroundColor: colors.background.primary,
  },
  cardWrap: {
    flex: 1,
    paddingHorizontal: spacing.base,
    paddingTop: spacing.base,
  },
  emiCardWrap: {
    paddingTop: spacing.sm,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  message: {
    marginTop: spacing.md,
    textAlign: 'center',
  },
});
