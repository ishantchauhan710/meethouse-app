import { createContext, useCallback, useContext, useState } from "react";
import ImageViewing from "react-native-image-viewing";

type ImagePreviewContextType = {
    openImagePreview: (images: string[]) => void;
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

    const openImagePreview = useCallback(
        (images: string[]) => {
            if (!images.length) {
                return;
            }

            setImages(images);
            setVisible(true);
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
                images={images.map((uri) => ({ uri }))}
                imageIndex={0}
                visible={visible}
                onRequestClose={closeImagePreview}
            />
        </ImagePreviewContext.Provider>
    );
}