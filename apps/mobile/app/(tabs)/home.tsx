import { SignedIn, SignedOut, useUser } from "@clerk/clerk-expo";
import { Link } from "expo-router";
import type { ReactNode } from "react";
import { Linking, ScrollView, View } from "react-native";

import { Button } from "@/components/nativewindui/Button";
import { Icon } from "@/components/nativewindui/Icon";
import { Text } from "@/components/nativewindui/Text";
import { SignOutButton } from "@/components/SignOutButton";
import { AppLogo } from "@/components/AppLogo";
import { useColorScheme } from "@/lib/useColorScheme";

export default function HomeScreen() {
  const { user } = useUser();
  const { colors } = useColorScheme();

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="pb-safe"
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
    >
      <View className="gap-8 px-6 pt-12">
        <SignedIn>
          <HeaderCard
            heading={`Welcome${user?.firstName ? `, ${user.firstName}` : ""}`}
            subheading="Here’s what’s new inside the Nativewind UI starter."
            description="Explore the component catalogue, review the MFA auth flows, and ship your styled features faster."
          >
            <View className="flex-row gap-3 pt-2">
              <Link href="/modal" asChild>
                <Button className="flex-1">
                  <Text>Browse components</Text>
                </Button>
              </Link>
              <View className="flex-1">
                <SignOutButton />
              </View>
            </View>
          </HeaderCard>
        </SignedIn>

        <SignedOut>
          <HeaderCard
            heading="Ready to jump back in?"
            subheading="Access the Nativewind UI toolkit by signing in."
            description="Authentication is backed by Clerk with MFA enabled so your sessions stay secure."
          >
            <View className="flex-row gap-3 pt-2">
              <Link href="/auth/(login)" asChild>
                <Button className="flex-1" variant="secondary">
                  <Text>Log in</Text>
                </Button>
              </Link>
              <Link href="/auth/(create-account)" asChild>
                <Button className="flex-1">
                  <Text>Sign up</Text>
                </Button>
              </Link>
            </View>
          </HeaderCard>
        </SignedOut>

        <View className="gap-4">
          <Text variant="heading" className="font-semibold">
            What’s inside
          </Text>
          <View className="gap-4">
            {FEATURE_CALLOUTS.map((feature) => (
              <View
                key={feature.title}
                className="gap-3 rounded-2xl border border-border bg-card/80 p-4 shadow-sm shadow-black/10 dark:shadow-none"
              >
                <View className="flex-row items-center gap-3">
                  <Icon name={feature.icon} size={32} color={colors.primary} />
                  <Text className="text-lg font-semibold">{feature.title}</Text>
                </View>
                <Text className="text-sm text-muted-foreground">
                  {feature.description}
                </Text>
              </View>
            ))}
          </View>
        </View>

        <FooterCard />
      </View>
    </ScrollView>
  );
}

type HeaderCardProps = {
  heading: string;
  subheading: string;
  description: string;
  children: ReactNode;
};

function HeaderCard({ heading, subheading, description, children }: HeaderCardProps) {
  return (
    <View className="gap-5 rounded-3xl border border-border bg-card/70 p-6 shadow-lg shadow-black/5 dark:shadow-none">
      <View className="items-center gap-2">
        <AppLogo size={48} />
        <Text className="text-xs uppercase tracking-[0.25em] text-muted-foreground">
          Nativewind UI
        </Text>
        <Text className="text-3xl font-semibold text-center">{heading}</Text>
        <Text className="text-base text-muted-foreground text-center">{subheading}</Text>
      </View>
      <Text className="rounded-2xl border border-dashed border-border/80 bg-background/60 px-4 py-3 text-center text-sm text-muted-foreground">
        {description}
      </Text>
      {children}
    </View>
  );
}

const FEATURE_CALLOUTS = [
  {
    title: "Nativewind primitives",
    description:
      "Typography, buttons, forms, alerts, and inputs already wired with Tailwind variants so you can stay consistent.",
    icon: "paintbrush.pointed.fill",
  },
  {
    title: "Clerk MFA flow",
    description:
      "Email verification during sign up plus OTP-based multi-factor sign in flows using Clerk’s Expo SDK.",
    icon: "lock.shield.fill",
  },
  {
    title: "Expo Router scaffolding",
    description:
      "A layout-first navigation stack with theming, modal examples, and consent flows ready for further routes.",
    icon: "square.grid.2x2.fill",
  },
] as const;

const FOOTER_LINKS = [
  { title: "Docs", url: "https://nativewindui.com" },
  { title: "Clerk dashboard", url: "https://dashboard.clerk.com" },
  { title: "Component library", url: "https://nativewindui.com/components" },
] as const;

function FooterCard() {
  return (
    <View className="gap-4 rounded-3xl border border-border bg-card/80 p-6 shadow-sm shadow-black/10 dark:shadow-none">
      <Text className="text-lg font-semibold">Need something else?</Text>
      <Text className="text-sm text-muted-foreground">
        Explore additional resources and keep iterating on this starter. Header and footer content
        from the Nativewind UI scaffolding now frame your signed-in experience.
      </Text>
      <View className="gap-3">
        {FOOTER_LINKS.map((link) => (
          <Button
            key={link.title}
            variant="secondary"
            onPress={() => {
              Linking.openURL(link.url).catch(() => {});
            }}
          >
            <Text>{link.title}</Text>
          </Button>
        ))}
      </View>
    </View>
  );
}
