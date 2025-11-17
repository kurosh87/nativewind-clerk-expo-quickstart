import { useAuth } from "@clerk/clerk-expo";
import { Redirect } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useState } from "react";

import { hasAcceptedConsent } from "@/lib/consent";

SplashScreen.preventAutoHideAsync().catch(() => {
  // ignore if splash screen was already prevented
});

export default function Index() {
  const { isLoaded, isSignedIn } = useAuth();
  const [hasConsent, setHasConsent] = useState<boolean | null>(null);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      const accepted = await hasAcceptedConsent();
      if (isMounted) {
        setHasConsent(accepted);
      }
    })();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (hasConsent !== null && isLoaded) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [hasConsent, isLoaded]);

  if (hasConsent === null || !isLoaded) {
    return null;
  }

  const nextRoute = hasConsent
    ? isSignedIn
      ? "/(tabs)/home"
      : "/auth"
    : "/welcome-consent";

  return <Redirect href={nextRoute} />;
}
