import React from 'react';
import { TouchableOpacity, View, type StyleProp, type ViewStyle } from 'react-native';
import { ArrowRight01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { AppText } from '../AppText';
import { accountStyles } from './accountStyles';
import { colors } from '@/src/theme';

const ICON_SIZE = 20;

export interface AccountMenuRowProps {
  title: string;
  icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
  onPress: () => void;
  showDivider?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * Single row inside an Account menu card (Figma Profile section).
 */
export function AccountMenuRow({
  title,
  icon: IconComponent,
  onPress,
  showDivider = true,
  style,
}: AccountMenuRowProps): React.JSX.Element {
  return (
    <TouchableOpacity
      style={[accountStyles.menuRow, showDivider && accountStyles.rowDivider, style]}
      onPress={onPress}
      activeOpacity={0.7}
      accessibilityRole="button"
    >
      <View style={[accountStyles.iconWell, accountStyles.iconWellMuted]}>
        <IconComponent size={ICON_SIZE} color={colors.primary.main} strokeWidth={2} />
      </View>
      <AppText style={accountStyles.rowTitle} numberOfLines={1}>
        {title}
      </AppText>
      <HugeiconsIcon icon={ArrowRight01Icon} size={18} color={colors.text.tertiary} />
    </TouchableOpacity>
  );
}
