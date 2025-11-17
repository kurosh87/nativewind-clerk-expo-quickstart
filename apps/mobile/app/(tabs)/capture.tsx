import { useState } from "react";
import { View } from "react-native";

import { Button } from "@/components/nativewindui/Button";
import { Icon } from "@/components/nativewindui/Icon";
import { Text } from "@/components/nativewindui/Text";

export default function CaptureScreen() {
  const [statusMessage, setStatusMessage] = useState<string>("Camera ready");

  return (
    <View className="flex-1 bg-background px-6 py-12 gap-8">
      <View className="gap-3 rounded-3xl border border-dashed border-border/80 bg-card/60 p-6 items-center">
        <Icon name="camera" size={48} className="text-primary" />
        <Text className="text-xl font-semibold text-center">Full-screen capture</Text>
        <Text className="text-center text-muted-foreground">
          This screen will launch the device camera with a full-screen preview. For now, tap the
          button below to simulate the action.
        </Text>
        <Button
          size="lg"
          className="w-full"
          onPress={() => {
            setStatusMessage("Camera launch requested");
          }}
        >
          <Text>Open camera</Text>
        </Button>
      </View>
      <View className="gap-3 rounded-3xl border border-border bg-card/70 p-6">
        <View className="flex-row items-center gap-3">
          <Icon name="doc.on.doc" size={32} className="text-primary" />
          <Text className="text-lg font-semibold">Upload documents or images</Text>
        </View>
        <Text className="text-sm text-muted-foreground">
          We&apos;ll allow users to attach files here. Use the placeholder button until the
          integration with image pickers is complete.
        </Text>
        <Button
          variant="secondary"
          onPress={() => {
            setStatusMessage("File picker requested");
          }}
        >
          <Text>Select a file</Text>
        </Button>
      </View>
      <View className="rounded-2xl border border-border/60 bg-card/50 px-4 py-3">
        <Text className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
          Status
        </Text>
        <Text className="pt-1 text-base">{statusMessage}</Text>
      </View>
    </View>
  );
}
