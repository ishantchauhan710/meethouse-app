import { Image } from "expo-image";
import { createContext, useCallback, useContext, useState } from "react";
import ImageViewing from "react-native-image-viewing";

type ImagePreviewContextType = {
    openImagePreview: (images: string[], index?: number) => void;
    closeImagePreview: () => void;
};

export const ImagePreviewContext =
    createContext<ImagePreviewContextType | null>(null);

export function useImagePreview() {
    const context = useContext(ImagePreviewContext);

    if (!context) {
        throw new Error(
            "useImagePreview must be used inside ImagePreviewProvider"
        );
    }

    return context;
}

export default function ImagePreviewProvider({
    children,
}: {
    children: React.ReactNode;
}) {
    const [visible, setVisible] = useState(false);
    const [images, setImages] = useState<string[]>([]);
    const [imageIndex, setImageIndex] = useState(0);

    const openImagePreview = useCallback(
        async (uris: string[], index = 0) => {
            if (!uris.length) return;

            // Preload the image the user actually tapped.
            try {
                await Image.prefetch(
                    uris[index],
                    "memory-disk"
                );
            } catch {
                // Let ImageViewing handle the error.
            }

            setImages(uris);
            setImageIndex(index);
            setVisible(true);

            // Preload the rest without blocking the viewer.
            uris.forEach((uri, i) => {
                if (i !== index) {
                    Image.prefetch(
                        uri,
                        "memory-disk"
                    ).catch(() => {});
                }
            });
        },
        []
    );

    const closeImagePreview = useCallback(() => {
        setVisible(false);
    }, []);

    return (
        <ImagePreviewContext.Provider
            value={{
                openImagePreview,
                closeImagePreview,
            }}
        >
            {children}

            <ImageViewing
                images={images.map((uri) => ({
                    uri,
                }))}
                imageIndex={imageIndex}
                visible={visible}
                onRequestClose={closeImagePreview}
            />
        </ImagePreviewContext.Provider>
    );
}