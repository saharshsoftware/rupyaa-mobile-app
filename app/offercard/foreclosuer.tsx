import React, { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, View, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Screen, Header, AppText, ZapcashLoading } from '@/src/components';
import { ActiveLoanRepaymentEmptyState, ForeclosureCard } from '@/src/components/loans';
import { colors, spacing } from '@/src/theme';
import { useGetExistingActiveLoanWithPaidRedirect } from '@/src/services/loans';
import { useCreatePaymentOrder, openSdkPaymentCheckout } from '@/src/services/payment';
import { resolveForeclosureTotalPayable } from '@/src/utils/loan-helpers';
import { fetchAndStoreAppConfig } from '@/src/hooks/useExternalAppConfig';
import { pollPaymentStatus } from '@/src/utils/pollPaymentStatus';
import { REACT_QUERY_KEYS, VERIFY_PAYMENT_MESSAGE } from '@/src/constants/data';

/**
 * Full-screen foreclosure: thin wrapper around ForeclosureCard.
 * Data from Get Existing Active Loan; CTA creates payment order and opens SDK checkout
 * (Cashfree or Razorpay).
 * On success, opens the payment success screen with the paid amount and remaining balance.
 */
export default function OfferForeclosuerScreen() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const activeLoanQuery = useGetExistingActiveLoanWithPaidRedirect();
  const createPaymentOrderMutation = useCreatePaymentOrder();
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [isVerifyingPayment, setIsVerifyingPayment] = useState(false);
  const verifyAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      verifyAbortRef.current?.abort();
    };
  }, []);

  const loan = activeLoanQuery.data?.loan ?? null;
  const isLoading =
    activeLoanQuery.isPending ||
    activeLoanQuery.shouldRedirectToHome ||
    (activeLoanQuery.isFetching && activeLoanQuery.data == null);
  // resolveForeclosureTotalPayable is the single source of truth for this amount.
  const foreclosureAmount = resolveForeclosureTotalPayable(loan);
  const totalDueOnDueDate = loan?.totalPayable ?? 0;
  const interestSaved = Math.max(0, totalDueOnDueDate - foreclosureAmount);

  const handleForeclosePress = useCallback(async () => {
    if (!loan?._id) return;
    setPaymentError(null);
    try {
      await fetchAndStoreAppConfig();
      const data = await createPaymentOrderMutation.mutateAsync({
        loanId: loan._id,
        amount: foreclosureAmount,
        paymentGateway: activeLoanQuery.data?.paymentGateway,
      });
      openSdkPaymentCheckout({
        data,
        amountRupees: foreclosureAmount,
        description: 'Loan foreclosure',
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
            if (!didSucceed || !loan?._id) {
              return;
            }
            const amountPaid = foreclosureAmount;
            const remainingAmount = Math.max(0, foreclosureAmount - amountPaid);
            const applicationNumber = loan.applicationNumber?.trim() ?? '';
            const loanId = applicationNumber || loan._id.slice(-7);
            void queryClient.invalidateQueries({
              queryKey: REACT_QUERY_KEYS.EXISTING_ACTIVE_LOAN,
            });
            router.replace({
              pathname: '/payment-success',
              params: {
                amountPaid: String(amountPaid),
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
    loan,
    foreclosureAmount,
    queryClient,
    activeLoanQuery.data?.paymentGateway,
    createPaymentOrderMutation.mutateAsync,
  ]);

  const error = activeLoanQuery.error;

  if (isLoading) {
    return (
      <Screen scroll={false} edges={['top', 'bottom']} style={styles.plainScreen}>
        <Header title={t('Foreclose Your Loan')} showBack onBackPress={() => router.back()} />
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
      <Screen scroll={false} edges={['top', 'bottom']} style={styles.plainScreen}>
        <Header title={t('Foreclose Your Loan')} showBack onBackPress={() => router.back()} />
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
      <Screen scroll={false} edges={['top', 'bottom']} style={styles.plainScreen}>
        <Header title={t('Foreclose Your Loan')} showBack onBackPress={() => router.back()} />
        <ActiveLoanRepaymentEmptyState activeLoanData={activeLoanQuery.data} />
      </Screen>
    );
  }

  return (
    <Screen scroll={false} edges={['top', 'bottom']} style={styles.plainScreen}>
      <Header title={t('Foreclose Your Loan')} showBack onBackPress={() => router.back()} />
      {isVerifyingPayment ? (
        <View style={styles.centered}>
          <ZapcashLoading visible={true} title={VERIFY_PAYMENT_MESSAGE.TITLE} message={VERIFY_PAYMENT_MESSAGE.MESSAGE} />
        </View>
      ) : (
        <View style={styles.cardWrap}>
          <ForeclosureCard
            loan={loan}
            foreclosureAmount={foreclosureAmount}
            interestSaved={interestSaved}
            totalDueOnDueDate={totalDueOnDueDate}
            onForeclosePress={handleForeclosePress}
            ctaLoading={createPaymentOrderMutation.isPending || isVerifyingPayment}
            ctaError={paymentError}
          />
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
