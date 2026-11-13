import * as ImageManipulator from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";

/**
 * Re-encodes an image to JPEG, stripping EXIF metadata (including any
 * embedded GPS coordinates) before the file is uploaded or stored.
 */
async function stripImageMetadata(uri: string): Promise<string> {
    const result = await ImageManipulator.manipulateAsync(
        uri,
        [],
        {
            compress: 0.8,
            format: ImageManipulator.SaveFormat.JPEG,
        },
    );

    return result.uri;
}

export async function pickImage(): Promise<string | null> {
    const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
        return null;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
    });

    if (result.canceled) {
        return null;
    }

    return stripImageMetadata(result.assets[0].uri);
}

export async function pickImages(
    limit = 6
): Promise<string[]> {
    const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
        return [];
    }

    const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsMultipleSelection: true,
        selectionLimit: limit,
        quality: 0.8,
    });

    if (result.canceled) {
        return [];
    }

    return Promise.all(
        result.assets.map((asset) => stripImageMetadata(asset.uri))
    );
}

export async function captureSelfie(): Promise<string | null> {
    const permission =
        await ImagePicker.requestCameraPermissionsAsync();

    if (!permission.granted) {
        return null;
    }

    const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ["images"],
        cameraType: ImagePicker.CameraType.front,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
    });

    if (result.canceled) {
        return null;
    }

    return stripImageMetadata(result.assets[0].uri);
}
