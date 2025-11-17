import type { ReactNode } from "react";
import { Platform, View, type ViewProps } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Icon } from "@/components/nativewindui/Icon";
import { Text } from "@/components/nativewindui/Text";
import { cn } from "@/lib/cn";

type AdaptiveSearchHeaderProps = ViewProps & {
  searchBar?: {
    placeholder?: string;
    content?: ReactNode;
  };
  materialUseSafeAreaTop?: boolean;
};

function AdaptiveSearchHeader({
  searchBar,
  materialUseSafeAreaTop = true,
  className,
  style,
  ...props
}: AdaptiveSearchHeaderProps) {
  const insets = useSafeAreaInsets();
  const paddingTop =
    Platform.OS === "android"
      ? (materialUseSafeAreaTop ? insets.top : 0) + 12
      : 0;

  return (
    <View
      className={cn("bg-background px-4 pb-4 dark:bg-background", className)}
      style={[{ paddingTop }, style]}
      {...props}
    >
      <View className="flex-row items-center gap-2 rounded-2xl border border-border/70 bg-card px-4 py-3">
        <Icon name="magnifyingglass" className="text-muted-foreground" />
        <Text className="text-muted-foreground">
          {searchBar?.placeholder ?? "Search"}
        </Text>
      </View>
      {searchBar?.content ? <View className="pt-4">{searchBar.content}</View> : null}
    </View>
  );
}

export { AdaptiveSearchHeader };
export { isLiquidGlassSupported } from "@/components/nativewindui/LargeTitleHeader/is-liquid-glass-supported";
