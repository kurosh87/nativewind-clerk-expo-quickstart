import type { ComponentProps, ReactNode } from 'react';
import { View } from 'react-native';

import { cn } from '@/lib/cn';

import { Text } from './Text';

type BadgeProps = ComponentProps<typeof View> & {
  children: ReactNode;
  className?: string;
};

export function Badge({ children, className, ...props }: BadgeProps) {
  return (
    <View
      className={cn(
        'min-h-[18px] min-w-[18px] items-center justify-center rounded-full bg-secondary px-1.5',
        className,
      )}
      {...props}>
      <Text variant="caption2" className="text-secondary-foreground text-center">
        {children}
      </Text>
    </View>
  );
}
