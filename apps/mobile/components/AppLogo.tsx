import { Text, View } from "react-native";

type AppLogoProps = {
  size?: number;
  label?: string;
  tagline?: string;
};

export function AppLogo({
  size = 48,
  label = "BIO",
  tagline,
}: AppLogoProps) {
  const fontSize = Math.max(14, size / 2.4);

  return (
    <View className="items-center justify-center gap-2">
      <View
        style={{ width: size, height: size }}
        className="items-center justify-center rounded-3xl border border-primary/40 bg-primary/10"
      >
        <Text
          style={{ fontSize }}
          className="font-semibold uppercase tracking-wider text-primary"
        >
          {label}
        </Text>
      </View>
      {tagline ? (
        <Text className="text-xs text-muted-foreground">{tagline}</Text>
      ) : null}
    </View>
  );
}
