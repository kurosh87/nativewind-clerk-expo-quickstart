import { FlashList } from "@shopify/flash-list";
import { cssInterop } from "nativewind";
import { useMemo } from "react";
import { Linking, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/nativewindui/Button";
import { Text } from "@/components/nativewindui/Text";
import { useColorScheme } from "@/lib/useColorScheme";

cssInterop(FlashList, {
  className: "style",
  contentContainerClassName: "contentContainerStyle",
});

const RESOURCES = [
  {
    title: "Nativewind UI",
    description: "Browse headline-ready UI patterns for React Native + Tailwind.",
    href: "https://nativewindui.com",
  },
  {
    title: "Clerk Expo docs",
    description: "Deep dive into the Expo SDK usage patterns and custom auth flows.",
    href: "https://clerk.com/docs/reference/expo/overview",
  },
  {
    title: "Expo Router guide",
    description: "Learn more about stacking route groups, tabs, and modals.",
    href: "https://expo.dev/router",
  },
] as const;

export default function DiscoverScreen() {
  const data = useMemo(() => RESOURCES, []);
  const insets = useSafeAreaInsets();

  return (
    <FlashList
      data={data}
      estimatedItemSize={120}
      contentContainerClassName="pb-safe pt-12"
      style={{ paddingBottom: insets.bottom }}
      ItemSeparatorComponent={() => <View className="h-3" />}
      renderItem={({ item }) => <ResourceCard resource={item} />}
    />
  );
}

function ResourceCard({
  resource,
}: {
  resource: {
    title: string;
    description: string;
    href: string;
  };
}) {
  const { colors } = useColorScheme();
  return (
    <View className="mx-6 gap-3 rounded-3xl border border-border bg-card/70 p-5 shadow-sm shadow-black/10 dark:shadow-none">
      <Text className="text-xl font-semibold">{resource.title}</Text>
      <Text className="text-sm text-muted-foreground">{resource.description}</Text>
      <Button
        variant="secondary"
        className="self-start"
        onPress={() => {
          Linking.openURL(resource.href).catch(() => {});
        }}
      >
        <Text>Open</Text>
      </Button>
      <View className="flex-row items-center gap-2 pt-1">
        <View className="h-1 w-1 rounded-full" style={{ backgroundColor: colors.mutedForeground }} />
        <Text variant="caption2" className="text-muted-foreground">
          {resource.href}
        </Text>
      </View>
    </View>
  );
}
