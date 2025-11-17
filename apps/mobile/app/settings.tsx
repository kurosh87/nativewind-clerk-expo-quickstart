import { router } from "expo-router";
import { Platform, Pressable, ScrollView, View } from "react-native";
import Animated, { FadeInUp } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { ReactNode } from "react";

import {
  AdaptiveSearchHeader,
  isLiquidGlassSupported,
} from "@/components/nativewindui/AdaptiveSearchHeader";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/nativewindui/Avatar";
import { Button } from "@/components/nativewindui/Button";
import { Icon } from "@/components/nativewindui/Icon";
import type { IconProps } from "@/components/nativewindui/Icon/types";
import { LargeTitleHeader } from "@/components/nativewindui/LargeTitleHeader";
import { List, ListSectionHeader } from "@/components/nativewindui/List";
import type { ListRenderItemInfo } from "@/components/nativewindui/List";
import { Text } from "@/components/nativewindui/Text";
import { cn } from "@/lib/cn";
import { useColorScheme } from "@/lib/useColorScheme";

type SettingsListItem =
  | {
      id: string;
      title: string;
      subTitle?: string;
      leftView?: ReactNode;
      rightText?: string;
      badge?: number;
    }
  | string;

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();

  return (
    <>
      {Platform.OS === "ios" && (
        <LargeTitleHeader
          title="Settings"
          backgroundColor="transparent"
          iosBackButtonTitle="Back"
          rightView={() => (
            <Pressable
              onPress={() => {
                router.push("/profile");
              }}
            >
              <Avatar
                alt="NativewindUI's avatar"
                className={cn("h-8 w-8", isLiquidGlassSupported && "h-9 w-9")}
              >
                <AvatarImage
                  source={{
                    uri: "https://pbs.twimg.com/profile_images/1782428433898708992/1voyv4_A_400x400.jpg",
                  }}
                />
                <AvatarFallback>
                  <Text>NU</Text>
                </AvatarFallback>
              </Avatar>
            </Pressable>
          )}
          searchBar={{
            content: (
              <ScrollView
                contentInsetAdjustmentBehavior="automatic"
                className={cn(
                  "flex-1",
                  Platform.OS === "ios" && "bg-background dark:bg-background",
                )}
              >
                <Animated.View entering={FadeInUp.delay(150)}>
                  <SearchContent />
                </Animated.View>
              </ScrollView>
            ),
          }}
        />
      )}
      <List<SettingsListItem>
        contentContainerStyle={Platform.select({
          ios: undefined,
          default: { paddingTop: insets.top },
        })}
        stickyHeaderIndices={Platform.select({ ios: undefined, default: [1] })}
        contentContainerClassName="bg-background pt-4 ios:bg-background ios:pt-0"
        contentInsetAdjustmentBehavior="automatic"
        variant="full-width"
        data={DATA}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        sectionHeaderAsGap
      />
    </>
  );
}

function renderItem<T extends SettingsListItem>(info: ListRenderItemInfo<T>) {
  if (info.item === "material-top-header") {
    return <MaterialTopHeader />;
  }
  if (info.item === "material-search-header") {
    return (
      <AdaptiveSearchHeader
        materialUseSafeAreaTop={false}
        searchBar={{
          placeholder: "Search Settings",
          content: <SearchContent />,
        }}
      />
    );
  }

  if (typeof info.item === "string") {
    return <ListSectionHeader {...info} />;
  }

  return (
    <Button
      size="lg"
      variant="plain"
      className="ios:gap-3 ios:px-6 justify-start px-8 py-5"
      onPress={() => {}}
    >
      {info.item.leftView}
      <View className="flex-1">
        <Text className="pl-4 text-xl font-normal">{info.item.title}</Text>
        <Text className="text-muted-foreground pl-4 text-base font-normal">
          {info.item.subTitle}
        </Text>
      </View>
    </Button>
  );
}

function IconView({ name }: { name: NonNullable<IconProps["name"]> }) {
  const { colors } = useColorScheme();
  return (
    <View>
      <Icon
        name={name}
        size={Platform.select({ ios: 27, default: 24 })}
        color={colors.foreground}
      />
    </View>
  );
}

function MaterialTopHeader() {
  return (
    <View className="gap-2 px-5 pb-5 pt-10">
      <View className="items-end">
        <Pressable
          onPress={() => {
            router.push("/profile");
          }}
        >
          <Avatar alt="Your Name's avatar" className="h-12 w-12">
            <AvatarImage
              source={{
                uri: "https://pbs.twimg.com/profile_images/1782428433898708992/1voyv4_A_400x400.jpg",
              }}
            />
            <AvatarFallback>
              <Text>NU</Text>
            </AvatarFallback>
          </Avatar>
        </Pressable>
      </View>
      <View>
        <Text variant="largeTitle">Settings</Text>
      </View>
    </View>
  );
}

function SearchContent() {
  return (
    <View className="items-center gap-4 pt-8">
      <Icon name="magnifyingglass" className="text-primary" />
      <Text>Search Settings</Text>
    </View>
  );
}

function keyExtractor(item: SettingsListItem) {
  return typeof item === "string" ? item : item.id;
}

const DATA: SettingsListItem[] = [
  ...(Platform.select<SettingsListItem[]>({
    ios: [],
    default: ["material-top-header", "material-search-header"],
  }) ?? []),
  {
    id: "4",
    title: "Wi-Fi",
    leftView: <IconView name="wifi" />,
    subTitle: "Network & Security",
  },
  {
    id: "5",
    title: "Play Station",
    leftView: <IconView name="playstation.logo" />,
    subTitle: "Connected Devices",
  },
  {
    id: "6",
    title: "Gift Cards",
    leftView: <IconView name="giftcard" />,
    subTitle: "Redeem & Balance",
  },
  {
    id: "7",
    title: "Locations",
    leftView: <IconView name="map" />,
    subTitle: "Privacy & Security",
  },
  {
    id: "8",
    title: "Notifications",
    leftView: <IconView name="bell" />,
    subTitle: "Alerts & Sounds",
  },
  {
    id: "9",
    title: "Focus",
    leftView: <IconView name="moon.stars" />,
    subTitle: "Do Not Disturb & Focus",
  },
  {
    id: "10",
    title: "Screen Time",
    leftView: <IconView name="stopwatch" />,
    subTitle: "App Limits & Content & Privacy Restrictions",
  },
  {
    id: "11",
    title: "General",
    leftView: <IconView name="gearshape" />,
    subTitle: "Language & Region, Profiles, Device Management",
  },
  {
    id: "12",
    title: "Game Center",
    leftView: <IconView name="gamecontroller" />,
    subTitle: "Google Play Settings",
  },
  {
    id: "13",
    title: "Accessibility",
    leftView: <IconView name="accessibility" />,
    subTitle: "Vision, Hearing, Physical & Motor Skills, Learning & Literacy",
  },
  {
    id: "14",
    title: "Artificial Intelligence",
    leftView: <IconView name="sparkle" />,
    subTitle: "Search, QuickType, Handoff, Spotlight Suggestions",
  },
];
