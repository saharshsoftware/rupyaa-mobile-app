import { StyleSheet } from 'react-native';
import { accountTheme } from './accountTheme';
import { colors, radius, spacing, typography } from '@/src/theme';

/**
 * Shared Account screen chrome (Figma Profile section).
 */
export const accountStyles = StyleSheet.create({
  cardShell: {
    backgroundColor: colors.background.primary,
    borderWidth: 1,
    borderColor: accountTheme.cardBorder,
    borderRadius: radius.md,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 52,
    paddingHorizontal: spacing.base,
  },
  iconWell: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  iconWellMuted: {
    backgroundColor: colors.primary.lightest,
  },
  iconWellPrimary: {
    backgroundColor: colors.primary.main,
  },
  iconWellDanger: {
    backgroundColor: accountTheme.logoutIconBg,
  },
  rowTitle: {
    flex: 1,
    minWidth: 0,
    fontSize: 15,
    fontFamily: typography.fontFamily.regular,
    color: accountTheme.profileName,
  },
  rowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: accountTheme.cardBorder,
  },
});
