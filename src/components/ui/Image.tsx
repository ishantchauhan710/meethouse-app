import { Image, ImageProps } from "expo-image";
import React, { useEffect, useState } from "react";

const DEFAULT_FALLBACK = require("@/assets/images/user_placeholder.png");

interface AppImageProps extends Omit<ImageProps, "source"> {
  source?: string | null;
  fallbackSource?: any;
}

export const AppImage = ({
  source,
  fallbackSource = DEFAULT_FALLBACK,
  onError,
  ...props
}: AppImageProps) => {
  const [failed, setFailed] = useState(false);

  // Reset error state when image URL changes
  useEffect(() => {
    setFailed(false);
  }, [source]);

  const imageSource =
    source && !failed
      ? { uri: source }
      : fallbackSource;

  return (
    <Image
      {...props}
      source={imageSource}
      placeholder={fallbackSource}
      placeholderContentFit="cover"
      contentFit="cover"
      cachePolicy="memory-disk"
      transition={0}
      onError={(event) => {
        setFailed(true);

        // Preserve custom onError if caller provides one
        onError?.(event);
      }}
    />
  );
};