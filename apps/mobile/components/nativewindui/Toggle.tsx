import type { ComponentProps } from 'react';
import { Platform, Switch } from 'react-native';

import { useColorScheme } from '@/lib/useColorScheme';

type ToggleProps = ComponentProps<typeof Switch>;

export function Toggle({ value, onValueChange, ...props }: ToggleProps) {
  const { colors } = useColorScheme();

  return (
    <Switch
      value={value}
      onValueChange={onValueChange}
      trackColor={{ false: colors.muted, true: colors.primary }}
      thumbColor={
        Platform.OS === 'android'
          ? value
            ? colors.primaryForeground
            : colors.card
          : undefined
      }
      ios_backgroundColor={colors.muted}
      {...props}
    />
  );
}
