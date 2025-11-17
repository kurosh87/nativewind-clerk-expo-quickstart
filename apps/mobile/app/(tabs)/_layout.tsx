import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Tabs } from 'expo-router';
import * as React from 'react';
import { Platform, Pressable, type PressableProps, View } from 'react-native';
import Animated, { useAnimatedStyle, useDerivedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Badge } from '@/components/nativewindui/Badge';
import { Icon } from '@/components/nativewindui/Icon';
import type { IconProps } from '@/components/nativewindui/Icon/types';
import { Text } from '@/components/nativewindui/Text';
import { cn } from '@/lib/cn';
import { useColorScheme } from '@/lib/useColorScheme';

export default function TabsLayout() {
  const { colors } = useColorScheme();
  return (
    <Tabs
      tabBar={TAB_BAR}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
      }}>
      <Tabs.Screen
        name="home"
        options={{
          title: 'Home',
          tabBarBadge: 2,
          tabBarIcon({ focused }) {
            return <Icon name={focused ? 'house.fill' : 'house'} size={26} />;
          },
        }}
      />
      <Tabs.Screen
        name="discover"
        options={{
          title: 'Discover',
          tabBarIcon({ focused }) {
            return <Icon name={focused ? 'sparkles' : 'sparkles.rectangle.stack'} size={26} />;
          },
        }}
      />
      <Tabs.Screen
        name="capture"
        options={{
          title: 'Capture',
          tabBarIcon({ focused }) {
            return <Icon name={focused ? 'camera.circle.fill' : 'camera'} size={26} />;
          },
        }}
      />
      <Tabs.Screen
        name="chat"
        options={{
          title: 'AI',
          tabBarIcon({ focused }) {
            return <Icon name={focused ? 'ellipsis.bubble.fill' : 'ellipsis.bubble'} size={26} />;
          },
        }}
      />
    </Tabs>
  );
}

const TAB_BAR = Platform.select({
  ios: undefined,
  android: (props: BottomTabBarProps) => <MaterialTabBar {...props} />,
});

const TAB_ICONS = {
  home: 'home-variant',
  discover: 'star',
  capture: 'camera',
  chat: 'chat-processing',
} as const;

function MaterialTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const { colors } = useColorScheme();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={{ paddingBottom: insets.bottom + 12 }}
      className="border-t-border/25 flex-row border-t bg-card pb-4 pt-3 dark:border-t-0">
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const label =
          options.tabBarLabel !== undefined
            ? options.tabBarLabel
            : options.title !== undefined
              ? options.title
              : route.name;

        const isFocused = state.index === index;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name, route.params);
          }
        };

        const onLongPress = () => {
          navigation.emit({
            type: 'tabLongPress',
            target: route.key,
          });
        };

        return (
          <MaterialTabItem
            key={route.name}
            accessibilityRole="button"
            accessibilityState={isFocused ? { selected: true } : {}}
            accessibilityLabel={options.tabBarAccessibilityLabel}
            testID={options.tabBarButtonTestID}
            onPress={onPress}
            onLongPress={onLongPress}
            isFocused={isFocused}
            label={
              typeof label === 'function'
                ? label({
                    focused: isFocused,
                    color: isFocused ? colors.foreground : colors.grey2,
                    children: options.title ?? route.name ?? '',
                    position: options.tabBarLabelPosition ?? 'below-icon',
                  })
                : label
            }
            name={TAB_ICONS[route.name as keyof typeof TAB_ICONS]}
            badge={options.tabBarBadge}
          />
        );
      })}
    </View>
  );
}

function MaterialTabItem({
  isFocused,
  name,
  badge,
  className,
  label,
  ...pressableProps
}: {
  isFocused: boolean;
  name: NonNullable<IconProps['materialCommunityIcon']>['name'];
  label: string | React.ReactNode;
  badge?: number | string;
} & Omit<PressableProps, 'children'>) {
  const { colors } = useColorScheme();
  const isFocusedValue = useDerivedValue(() => isFocused);
  const animatedStyle = useAnimatedStyle(() => {
    return {
      position: 'absolute',
      transform: [{ scaleX: withTiming(isFocusedValue.value ? 1 : 0, { duration: 200 }) }],
      opacity: withTiming(isFocusedValue.value ? 1 : 0, { duration: 200 }),
      bottom: 0,
      top: 0,
      left: 0,
      right: 0,
      borderRadius: 100,
    };
  });

  return (
    <Pressable className={cn('flex-1 items-center', className)} {...pressableProps}>
      <View className="h-8 w-16 items-center justify-center overflow-hidden rounded-full ">
        <Animated.View style={animatedStyle} className="bg-secondary/70 dark:bg-secondary" />
        <View>
          <Icon
            materialCommunityIcon={{ name }}
            name="questionmark"
            color={isFocused ? colors.foreground : colors.grey2}
          />
          {!!badge && <Badge className="absolute -right-2 -top-1">{badge}</Badge>}
        </View>
      </View>
      <Text variant="caption2" className={cn('pt-1', !isFocused && 'text-muted-foreground')}>
        {label}
      </Text>
    </Pressable>
  );
}
