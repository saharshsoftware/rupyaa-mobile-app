import React from 'react';
import { Image, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { RATE_STAR_VALUES } from '@/src/config/rating';
import { IMAGES } from '@/src/constants/images';
import { colors, radius, spacing } from '@/src/theme';

const STAR_ICON_SIZE = 28;
const PLAIN_STAR_ICON_SIZE = 32;
const STAR_TILE_FILLS = ['#FFF6D6', '#FFF0C4', '#FFE8AC', '#FFE29A', '#FFD56A'] as const;

export type RateStarTilesVariant = 'tiles' | 'plain';

export interface RateStarTilesProps {
  selectedRating: number;
  isDisabled?: boolean;
  variant?: RateStarTilesVariant;
  onSelectRating?: (rating: number) => void;
}

interface RateStarIconProps {
  isFilled: boolean;
  size: number;
}

function RateStarIcon({ isFilled, size }: RateStarIconProps): React.JSX.Element {
  const iconStyle = size === PLAIN_STAR_ICON_SIZE ? styles.plainStarIcon : styles.starIcon;
  return (
    <Image
      source={isFilled ? IMAGES.RATE_STAR_FILLED : IMAGES.RATE_STAR_OUTLINE}
      style={iconStyle}
      resizeMode="contain"
    />
  );
}

interface StarTileProps {
  starValue: number;
  selectedRating: number;
  isDisabled: boolean;
  variant: RateStarTilesVariant;
  onSelectRating?: (rating: number) => void;
}

function StarTile({
  starValue,
  selectedRating,
  isDisabled,
  variant,
  onSelectRating,
}: StarTileProps): React.JSX.Element {
  const { t } = useTranslation();
  const isIdle = selectedRating === 0;
  const isStarFilled = !isIdle && starValue <= selectedRating;
  const hasStrongBorder = isIdle
    ? starValue === RATE_STAR_VALUES.length
    : starValue === selectedRating;
  const isPlain = variant === 'plain';
  const handlePress = (): void => {
    onSelectRating?.(starValue);
  };
  const isInteractive = onSelectRating != null && !isDisabled;
  return (
    <TouchableOpacity
      style={[
        isPlain ? styles.plainStar : styles.starTile,
        !isPlain && { backgroundColor: STAR_TILE_FILLS[starValue - 1] },
        !isPlain && hasStrongBorder && styles.starTileChosen,
      ]}
      onPress={handlePress}
      disabled={!isInteractive}
      activeOpacity={0.85}
      accessibilityRole="button"
      accessibilityLabel={t('Rate {{count}} stars', { count: starValue })}
      accessibilityState={{ selected: isStarFilled, disabled: !isInteractive }}
    >
      <RateStarIcon
        isFilled={isStarFilled}
        size={isPlain ? PLAIN_STAR_ICON_SIZE : STAR_ICON_SIZE}
      />
    </TouchableOpacity>
  );
}

/**
 * Interactive 1-5 star control used by Rate Us cards and sheets.
 */
export function RateStarTiles({
  selectedRating,
  isDisabled = false,
  variant = 'tiles',
  onSelectRating,
}: RateStarTilesProps): React.JSX.Element {
  return (
    <View style={variant === 'plain' ? styles.plainRow : styles.starRow}>
      {RATE_STAR_VALUES.map((starValue) => (
        <StarTile
          key={starValue}
          starValue={starValue}
          selectedRating={selectedRating}
          isDisabled={isDisabled}
          variant={variant}
          onSelectRating={onSelectRating}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  starRow: {
    width: '100%',
    flexDirection: 'row',
    gap: spacing.md,
  },
  starIcon: {
    width: STAR_ICON_SIZE,
    height: STAR_ICON_SIZE,
  },
  plainStarIcon: {
    width: PLAIN_STAR_ICON_SIZE,
    height: PLAIN_STAR_ICON_SIZE,
  },
  plainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  starTile: {
    flex: 1,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.primary.main,
    borderRadius: radius.md,
    shadowColor: colors.primary.main,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.16,
    shadowRadius: 6,
    elevation: 2,
  },
  starTileChosen: {
    borderWidth: 2,
  },
  plainStar: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xs,
  },
});
