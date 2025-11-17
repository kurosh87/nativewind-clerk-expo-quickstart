import "@/global.css";
import "expo-dev-client";

import { ClerkProvider } from "@clerk/clerk-expo";
import { tokenCache } from "@clerk/clerk-expo/token-cache";
import { ThemeProvider as NavThemeProvider } from "@react-navigation/native";
import * as Device from "expo-device";
import { Link, Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Platform, Pressable, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { PortalHost } from "@rn-primitives/portal";

import { Icon } from "@/components/nativewindui/Icon";
import { ThemeToggle } from "@/components/nativewindui/ThemeToggle";
import { cn } from "@/lib/cn";
import { useColorScheme } from "@/lib/useColorScheme";
import { NAV_THEME } from "@/theme";

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from "expo-router";

const isIos26 = Platform.select({
  default: false,
  ios: Device.osVersion?.startsWith("26."),
});

const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY;

export default function RootLayout() {
  const { colorScheme, isDarkColorScheme } = useColorScheme();

  if (!publishableKey) {
    throw new Error(
      "Missing EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY. Set it in apps/mobile/.env",
    );
  }

  return (
    <ClerkProvider tokenCache={tokenCache} publishableKey={publishableKey}>
      <StatusBar
        key={`root-status-bar-${isDarkColorScheme ? "light" : "dark"}`}
        style={isDarkColorScheme ? "light" : "dark"}
      />
      {/* WRAP YOUR APP WITH ANY ADDITIONAL PROVIDERS HERE */}
      {/* <ExampleProvider> */}
      <KeyboardProvider
        statusBarTranslucent
        navigationBarTranslucent
      >
        <GestureHandlerRootView style={{ flex: 1 }}>
          <NavThemeProvider value={NAV_THEME[colorScheme]}>
            <Stack>
              <Stack.Screen name="index" options={APP_HEADER_OPTIONS} />
              <Stack.Screen name="(tabs)" options={APP_HEADER_OPTIONS} />
              <Stack.Screen name="settings" options={{ headerShown: false }} />
              <Stack.Screen
                name="welcome-consent"
                options={{ headerShown: false }}
              />
              <Stack.Screen name="auth" options={{ headerShown: false }} />
              <Stack.Screen name="modal" options={MODAL_OPTIONS} />
            </Stack>
            <PortalHost />
          </NavThemeProvider>
        </GestureHandlerRootView>
      </KeyboardProvider>
      {/* </ExampleProvider> */}
    </ClerkProvider>
  );
}

const APP_HEADER_OPTIONS = {
  headerLargeTitle: true,
  headerTransparent: isIos26,
  title: "NativewindUI",
  headerRight: () => <HeaderActions />,
} as const;

function HeaderActions() {
  return (
    <View className={cn("flex-row items-center gap-3", isIos26 && "pr-1.5")}>
      <ThemeToggle />
      <SettingsIcon />
    </View>
  );
}

function SettingsIcon() {
  return (
    <Link href="/settings" asChild>
      <Pressable
        className={cn("opacity-80 active:opacity-50", isIos26 && "px-1.5")}
      >
        <Icon name="gearshape" className="text-foreground" />
      </Pressable>
    </Link>
  );
}

const MODAL_OPTIONS = {
  presentation: "modal",
  animation: "fade_from_bottom", // for android
  title: "Settings",
  headerRight: () => <ThemeToggle />,
} as const;
