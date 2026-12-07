import React from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { AppText } from './AppText';
import { Checkbox } from './Checkbox';
import { WhatsAppIcon } from './icons';
import { colors, typography } from '@/src/theme';
import { STRING_DATA } from '@/src/constants/data';

interface WhatsAppConsentCheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  checkedColor?: string;
  style?: ViewStyle;
}

export function WhatsAppConsentCheckbox({
  checked,
  onChange,
  checkedColor,
  style,
}: WhatsAppConsentCheckboxProps) {
  return (
    <Checkbox checked={checked} onChange={onChange} checkedColor={checkedColor} style={style}>
      <View style={styles.label}>
        <AppText style={styles.labelText} variant="caption">
          I agree to receive{' '}
          <View style={styles.icon}>
            <WhatsAppIcon />
          </View>
          {' '}WhatsApp updates and promotional offers from {STRING_DATA.APP_NAME}, including offers on
          financial products.
        </AppText>
      </View>
    </Checkbox>
  );
}

const styles = StyleSheet.create({
  label: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  labelText: {
    flexShrink: 1,
    color: colors.text.primary,
    fontSize: typography.fontSize.xs,
  },
  icon: {
    transform: [{ translateY: 4 }],
  },
});
