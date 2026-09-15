import { Image, ImageProps } from "expo-image";
import React, { useEffect, useState } from "react";

const DEFAULT_FALLBACK = require("@/assets/images/user_placeholder.png");

interface AppImageProps extends ImageProps {
    fallbackSource?: ImageProps["source"];
}

export const AppImage = ({
    source,
    fallbackSource = DEFAULT_FALLBACK,
    onError,
    ...props
}: AppImageProps) => {
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        setFailed(false);
    }, [source]);

    return (
        <Image
            {...props}
            source={failed ? fallbackSource : source}
            placeholder={failed ? undefined : fallbackSource}
            placeholderContentFit="cover"
            cachePolicy="memory-disk"
            contentFit="cover"
            transition={0}
            onError={(event) => {
                setFailed(true);
                onError?.(event);
            }}
        />
    );
};