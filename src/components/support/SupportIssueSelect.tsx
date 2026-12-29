import React, { useCallback, useMemo, useState } from 'react';
import {
  FlatList,
  Keyboard,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { ChevronDown, Search } from 'lucide-react-native';
import { AppText } from '@/src/components/AppText';
import { useKeyboardHeight } from '@/src/hooks/useKeyboardHeight';
import { useLocaleStore } from '@/src/store/useLocaleStore';
import { colors, getFieldTextStyle, radius, spacing } from '@/src/theme';
import type { SupportIssueDropdownOption } from '@/src/utils/supportIssueOptions';

const FIELD_MIN_HEIGHT = 40;
const CHEVRON_SIZE = 16;
const SEARCH_ICON_SIZE = 16;
const RADIO_SIZE = 18;
const RADIO_DOT_SIZE = 8;
const SHEET_MAX_HEIGHT = '78%';

export interface SupportIssueSelectProps {
  label: string;
  value?: string;
  options: readonly SupportIssueDropdownOption[];
  onChange: (value: string) => void;
  onBlur?: () => void;
  error?: string;
  required?: boolean;
  placeholder?: string;
  disabled?: boolean;
}

interface SupportIssueOptionRowProps {
  option: SupportIssueDropdownOption;
  isSelected: boolean;
  isLast: boolean;
  onSelect: (value: string) => void;
}

function normalizeSearchValue(value: string): string {
  return value.trim().toLowerCase();
}

function SupportIssueOptionRow({
  option,
  isSelected,
  isLast,
  onSelect,
}: SupportIssueOptionRowProps): React.JSX.Element {
  const { t } = useTranslation();
  const handlePress = (): void => {
    onSelect(option.value);
  };
  return (
    <Pressable
      style={[
        styles.optionRow,
        isSelected && styles.optionRowSelected,
        isLast && styles.optionRowLast,
      ]}
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityState={{ selected: isSelected }}
    >
      <View style={[styles.radio, isSelected && styles.radioSelected]}>
        {isSelected ? <View style={styles.radioDot} /> : null}
      </View>
      <AppText
        variant="caption"
        weight={isSelected ? 'semiBold' : 'regular'}
        color={isSelected ? 'black' : 'textprimary'}
        style={styles.optionLabel}
      >
        {t(option.label)}
      </AppText>
    </Pressable>
  );
}

export function SupportIssueSelect({
  label,
  value,
  options,
  onChange,
  onBlur,
  error,
  required = false,
  placeholder = 'Select an issue category',
  disabled = false,
}: SupportIssueSelectProps): React.JSX.Element {
  const { t } = useTranslation();
  const language = useLocaleStore((state) => state.language);
  const insets = useSafeAreaInsets();
  const [isSheetVisible, setIsSheetVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const keyboardHeight = useKeyboardHeight(isSheetVisible);
  const selectedOption = useMemo(
    () => options.find((option) => option.value === value),
    [options, value],
  );
  const hasSelection = selectedOption != null;
  const displayText = hasSelection ? t(selectedOption.label) : t(placeholder);
  const fieldTextStyle = getFieldTextStyle(language, { isPlaceholder: !hasSelection });
  const searchTextStyle = getFieldTextStyle(language);
  const sheetBottomPadding = Math.max(insets.bottom, spacing.base) + keyboardHeight;
  const filteredOptions = useMemo(() => {
    const normalizedQuery = normalizeSearchValue(searchQuery);
    if (normalizedQuery.length === 0) return options;
    return options.filter((option) => {
      const englishLabel = normalizeSearchValue(option.label);
      const translatedLabel = normalizeSearchValue(t(option.label));
      return englishLabel.includes(normalizedQuery) || translatedLabel.includes(normalizedQuery);
    });
  }, [options, searchQuery, t]);
  const hasFilteredOptions = filteredOptions.length > 0;

  const handleOpen = useCallback((): void => {
    if (disabled) return;
    Keyboard.dismiss();
    setSearchQuery('');
    setIsSheetVisible(true);
  }, [disabled]);

  const handleClose = useCallback((): void => {
    setIsSheetVisible(false);
    setSearchQuery('');
    onBlur?.();
  }, [onBlur]);

  const handleSelect = useCallback((nextValue: string): void => {
    onChange(nextValue);
    setIsSheetVisible(false);
    setSearchQuery('');
    onBlur?.();
  }, [onBlur, onChange]);

  const renderOption = useCallback(({ item, index }: { item: SupportIssueDropdownOption; index: number }) => (
    <SupportIssueOptionRow
      option={item}
      isSelected={item.value === value}
      isLast={index === filteredOptions.length - 1}
      onSelect={handleSelect}
    />
  ), [filteredOptions.length, handleSelect, value]);

  const keyExtractor = useCallback(
    (item: SupportIssueDropdownOption): string => item.value,
    [],
  );

  return (
    <View style={styles.container}>
      <AppText style={styles.label} weight="medium">
        {t(label)}
        {required ? <AppText style={styles.required}> *</AppText> : null}
      </AppText>
      <Pressable
        style={[
          styles.field,
          error != null && styles.fieldError,
          disabled && styles.fieldDisabled,
        ]}
        onPress={handleOpen}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityState={{ disabled, expanded: isSheetVisible }}
        accessibilityLabel={t(label)}
      >
        <Text numberOfLines={2} style={[styles.fieldText, fieldTextStyle]}>
          {displayText}
        </Text>
        <ChevronDown size={CHEVRON_SIZE} color={colors.text.secondary} strokeWidth={2} />
      </Pressable>
      {error != null ? <AppText style={styles.errorText}>{error}</AppText> : null}

      <Modal
        visible={isSheetVisible}
        transparent
        animationType="slide"
        onRequestClose={handleClose}
      >
        <View style={styles.overlay}>
          <Pressable style={styles.overlayDismiss} onPress={handleClose} />
          <View style={[styles.sheet, { paddingBottom: sheetBottomPadding }]}>
            <View style={styles.handle} />
            <AppText variant="body" weight="semiBold" color="black" align="center" style={styles.sheetTitle}>
              {t(label)}
            </AppText>
            <View style={styles.searchField}>
              <Search size={SEARCH_ICON_SIZE} color={colors.text.secondary} strokeWidth={2} />
              <TextInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder={t('Search issues')}
                placeholderTextColor={colors.text.tertiary}
                style={[styles.searchInput, searchTextStyle]}
                autoCorrect={false}
                autoCapitalize="none"
                returnKeyType="search"
              />
            </View>
            {hasFilteredOptions ? (
              <FlatList
                data={filteredOptions}
                keyExtractor={keyExtractor}
                renderItem={renderOption}
                style={styles.optionList}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
              />
            ) : (
              <View style={styles.emptyState}>
                <AppText variant="caption" color="gray" align="center">
                  {t('No matching issues')}
                </AppText>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.sm,
  },
  label: {
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  required: {
    color: colors.error.main,
  },
  field: {
    minHeight: FIELD_MIN_HEIGHT,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.primary.main,
    backgroundColor: colors.primary.lightest_3,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  fieldError: {
    borderColor: colors.error.main,
  },
  fieldDisabled: {
    backgroundColor: colors.background.secondary,
    borderColor: colors.border.light,
  },
  fieldText: {
    flex: 1,
  },
  errorText: {
    color: colors.error.main,
    marginTop: spacing.xs,
  },
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  overlayDismiss: {
    flex: 1,
  },
  sheet: {
    backgroundColor: colors.background.primary,
    borderTopLeftRadius: radius['2xl'],
    borderTopRightRadius: radius['2xl'],
    paddingTop: spacing.sm,
    maxHeight: SHEET_MAX_HEIGHT,
  },
  handle: {
    alignSelf: 'center',
    width: spacing['3xl'],
    height: spacing.xs,
    borderRadius: radius.full,
    backgroundColor: colors.border.main,
    marginBottom: spacing.md,
  },
  sheetTitle: {
    marginBottom: spacing.md,
    paddingHorizontal: spacing.base,
  },
  searchField: {
    marginHorizontal: spacing.base,
    marginBottom: spacing.sm,
    minHeight: FIELD_MIN_HEIGHT,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border.light,
    backgroundColor: colors.background.secondary,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  searchInput: {
    flex: 1,
    paddingVertical: spacing.sm,
  },
  optionList: {
    flexGrow: 0,
  },
  optionRow: {
    minHeight: spacing['4xl'],
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border.light,
  },
  optionRowSelected: {
    backgroundColor: colors.primary.lightest_2,
  },
  optionRowLast: {
    borderBottomWidth: 0,
  },
  optionLabel: {
    flex: 1,
  },
  radio: {
    width: RADIO_SIZE,
    height: RADIO_SIZE,
    borderRadius: radius.full,
    borderWidth: 2,
    borderColor: colors.border.dark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: {
    borderColor: colors.primary.main,
    backgroundColor: colors.primary.lightest,
  },
  radioDot: {
    width: RADIO_DOT_SIZE,
    height: RADIO_DOT_SIZE,
    borderRadius: radius.full,
    backgroundColor: colors.primary.main,
  },
  emptyState: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing['2xl'],
  },
});
