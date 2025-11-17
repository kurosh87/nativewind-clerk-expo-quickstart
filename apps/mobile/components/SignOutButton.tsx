import { useClerk } from "@clerk/clerk-expo";
import { useRouter } from "expo-router";

import { Button } from "@/components/nativewindui/Button";
import { Text } from "@/components/nativewindui/Text";

export function SignOutButton() {
  const router = useRouter();
  const { signOut } = useClerk();

  const handleSignOut = async () => {
    try {
      await signOut();
      router.replace("/auth");
    } catch (error) {
      console.error("Unable to sign out", error);
    }
  };

  return (
    <Button variant="secondary" onPress={handleSignOut}>
      <Text>Sign out</Text>
    </Button>
  );
}
