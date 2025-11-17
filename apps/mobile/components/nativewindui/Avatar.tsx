import type { ImageProps, ViewProps } from "react-native";
import { Image, View } from "react-native";
import type { ReactNode } from "react";
import { createContext, useContext, useMemo, useState } from "react";

import { Text } from "@/components/nativewindui/Text";
import { cn } from "@/lib/cn";

type AvatarContextValue = {
  isImageLoaded: boolean;
  setImageLoaded: (value: boolean) => void;
};

const AvatarContext = createContext<AvatarContextValue | undefined>(undefined);

type AvatarProps = ViewProps & {
  className?: string;
  alt?: string;
  children?: ReactNode;
};

function Avatar({ className, children, ...props }: AvatarProps) {
  const [isImageLoaded, setImageLoaded] = useState(false);
  const value = useMemo(
    () => ({
      isImageLoaded,
      setImageLoaded,
    }),
    [isImageLoaded],
  );

  return (
    <AvatarContext.Provider value={value}>
      <View
        className={cn(
          "h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-muted",
          className,
        )}
        {...props}
      >
        {children}
      </View>
    </AvatarContext.Provider>
  );
}

type AvatarImageProps = ImageProps & {
  className?: string;
};

function AvatarImage({ className, onLoadEnd, ...props }: AvatarImageProps) {
  const context = useContext(AvatarContext);
  return (
    <Image
      className={cn("h-full w-full", className)}
      onLoadEnd={(event) => {
        context?.setImageLoaded(true);
        onLoadEnd?.(event);
      }}
      {...props}
    />
  );
}

type AvatarFallbackProps = ViewProps & {
  children?: ReactNode;
  className?: string;
};

function AvatarFallback({ className, children, ...props }: AvatarFallbackProps) {
  const context = useContext(AvatarContext);
  if (context?.isImageLoaded) {
    return null;
  }
  return (
    <View
      className={cn("absolute inset-0 items-center justify-center", className)}
      pointerEvents="none"
      {...props}
    >
      <Text className="text-card-foreground font-semibold">{children}</Text>
    </View>
  );
}

export { Avatar, AvatarFallback, AvatarImage };
