import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import {
  FileText,
  Shield,
  Headphones,
  HelpCircle,
  Lock,
  Award,
  ShieldAlert,
  Users,
  Languages,
  FileTextIcon,
} from 'lucide-react-native';
import { Screen, ConfirmationModal } from '@/src/components';
import {
  AccountLogoutRow,
  AccountMenuSection,
  AccountProfileCard,
  type AccountMenuItem,
} from '@/src/components/account';
import { accountTheme } from '@/src/components/account/accountTheme';
import { RateUsAccountCard } from '@/src/components/home';
import DeviceVersionInfo from '@/src/components/DeviceVersionInfo';
import { authService } from '@/src/services/auth/authService';
import { storageService } from '@/src/services/storage/storageService';
import { clearPersonalDetailsCache } from '@/src/services/user/userService';
import { usePersonalDetails } from '@/src/hooks/usePersonalDetails';
import { getShowContacts } from '@/src/config/resolvedAppConfig';
import { useAppConfigStore } from '@/src/store/useAppConfigStore';
import { colors, spacing } from '@/src/theme';

const helpActions: readonly AccountMenuItem[] = [
  {
    id: 'faq',
    title: 'FAQ',
    icon: HelpCircle,
    route: '/faq',
  },
  {
    id: 'support',
    title: 'Support',
    icon: Headphones,
    route: '/support',
  },
  {
    id: 'need-help',
    title: 'Raise a concern',
    icon: HelpCircle,
    route: '/need-help',
  },
  {
    id: 'grievance-redressal-mechanism',
    title: 'Grievance Redressal Mechanism',
    icon: FileTextIcon,
    route: '/grievance-redressal-mechanism',
  },
];

const preferenceActions: readonly AccountMenuItem[] = [
  {
    id: 'language',
    title: 'Language',
    icon: Languages,
    route: '/language-selection',
  },
  {
    id: 'permissions',
    title: 'Permissions',
    icon: ShieldAlert,
    route: '/user-permissions',
  },
];

const aboutActions: readonly AccountMenuItem[] = [
  {
    id: 'privacy-policy',
    title: 'Privacy Policy',
    icon: Shield,
    route: '/privacy',
  },
  {
    id: 'terms-of-service',
    title: 'Terms of Service',
    icon: Lock,
    route: '/terms',
  },
  {
    id: 'lending-partners',
    title: 'Lending Partners',
    icon: Award,
    route: '/lending-partners',
  },
  {
    id: 'grievance-redressal-policy',
    title: 'Grievance Redressal Policy',
    icon: FileText,
    route: '/grievance-redressal-policy',
  },
];

const contactsMenuItem: AccountMenuItem = {
  id: 'contacts',
  title: 'Refer',
  icon: Users,
  route: '/contacts',
};

export default function AccountHome() {
  const router = useRouter();
  const { personalDetails } = usePersonalDetails(true);
  useAppConfigStore((s) => s.config);
  const showGoogleContacts = getShowContacts();
  const [logoutModalVisible, setLogoutModalVisible] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const displayName = personalDetails?.firstName ?? 'User';
  const displayContact = personalDetails?.phoneNumber ?? '';
  const preferenceItems = showGoogleContacts
    ? [...preferenceActions, contactsMenuItem]
    : preferenceActions;

  const handleLogout = async (): Promise<void> => {
    setLogoutModalVisible(false);
    setIsLoggingOut(true);
    try {
      await authService.logout();
      await storageService.clearAllAppStorage();
      clearPersonalDetailsCache();
    } catch {
      await storageService.clearAllAppStorage();
    } finally {
      setIsLoggingOut(false);
      router.replace('/auth/mobile-verification');
    }
  };

  const handleMenuItemPress = (route: string): void => {
    router.push(route as Parameters<typeof router.push>[0]);
  };

  return (
    <>
      <Screen
        edges={[]}
        contentContainerStyle={styles.scrollContent}
        style={styles.screen}
      >
        <LinearGradient
          colors={[colors.primary.main, 'rgba(254, 197, 48, 0.35)', 'rgba(254, 197, 48, 0)']}
          locations={[0, 0.45, 1]}
          style={styles.topGradient}
          pointerEvents="none"
        />
        <AccountProfileCard
          displayName={displayName}
          displayContact={displayContact}
          onPress={() => handleMenuItemPress('/my-profile')}
        />
        <AccountMenuSection
          title="Help"
          items={helpActions}
          onItemPress={handleMenuItemPress}
        />
        <RateUsAccountCard />
        <AccountMenuSection
          title="Preferences"
          items={preferenceItems}
          onItemPress={handleMenuItemPress}
        />
        <AccountMenuSection
          title="About"
          items={aboutActions}
          onItemPress={handleMenuItemPress}
        />
        <AccountLogoutRow
          onPress={() => setLogoutModalVisible(true)}
          isLoading={isLoggingOut}
        />
        <DeviceVersionInfo />
      </Screen>
      <ConfirmationModal
        visible={logoutModalVisible}
        message="Are you sure you want to logout?"
        confirmLabel="Logout"
        editLabel="Cancel"
        onConfirm={handleLogout}
        onEdit={() => setLogoutModalVisible(false)}
        confirmButtonVariant="danger"
      />
    </>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.background.primary,
  },
  scrollContent: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.base,
    paddingBottom: spacing['3xl'],
  },
  topGradient: {
    position: 'absolute',
    top: -spacing['5xl'],
    left: 0,
    right: 0,
    height: accountTheme.topGradientHeight,
  },
});
