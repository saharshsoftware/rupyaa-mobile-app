import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { AppText } from '../AppText';
import { accountTheme } from './accountTheme';
import { getInitials } from '@/src/utils/profile-formatters';
import { colors, radius, spacing, typography } from '@/src/theme';

const AVATAR_SIZE = 40;

export interface AccountProfileCardProps {
  displayName: string;
  displayContact: string;
  onPress?: () => void;
}

/**
 * Cream profile card (Figma Profile section) — yellow border, avatar + name + phone.
 */
export function AccountProfileCard({
  displayName,
  displayContact,
  onPress,
}: AccountProfileCardProps): React.JSX.Element {
  const avatarLetter = (getInitials(displayName).charAt(0) || 'U').toUpperCase();
  const content = (
    <View style={styles.row}>
      <View style={styles.avatar}>
        <AppText style={styles.avatarText} numberOfLines={1}>
          {avatarLetter}
        </AppText>
      </View>
      <View style={styles.info}>
        {displayName.length > 0 ? (
          <AppText style={styles.name} numberOfLines={1}>
            {displayName.toUpperCase()}
          </AppText>
        ) : null}
        {displayContact.length > 0 ? (
          <AppText style={styles.contact} numberOfLines={1}>
            {displayContact}
          </AppText>
        ) : null}
      </View>
    </View>
  );
  if (onPress == null) {
    return <View style={styles.card}>{content}</View>;
  }
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.75}
      accessibilityRole="button"
    >
      {content}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.primary.lightest_2,
    borderWidth: 1,
    borderColor: colors.primary.main,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    height: 64,
    marginBottom: spacing.base,
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: radius.full,
    backgroundColor: colors.primary.main,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  avatarText: {
    fontSize: typography.fontSize.xl,
    fontFamily: typography.fontFamily.semiBold,
    color: colors.background.cream,
  },
  info: {
    flex: 1,
    minWidth: 0,
  },
  name: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.semiBold,
    color: accountTheme.profileName,
  },
  contact: {
    marginTop: 2,
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.regular,
    color: accountTheme.sectionLabel,
  },
});
