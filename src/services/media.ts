import * as ImagePicker from "expo-image-picker";
import { Alert } from "react-native";

export async function pickImage(): Promise<string | null> {
    const choice = await new Promise<"camera" | "gallery" | null>(
        (resolve) => {
            Alert.alert(
                "Choose Photo",
                "Select where you want to pick your photo from",
                [
                    {
                        text: "Camera",
                        onPress: () => resolve("camera"),
                    },
                    {
                        text: "Gallery",
                        onPress: () => resolve("gallery"),
                    },
                    {
                        text: "Cancel",
                        style: "cancel",
                        onPress: () => resolve(null),
                    },
                ]
            );
        }
    );

    if (!choice) return null;

    if (choice === "camera") {
        const permission =
            await ImagePicker.requestCameraPermissionsAsync();

        if (!permission.granted) {
            return null;
        }

        const result = await ImagePicker.launchCameraAsync({
            mediaTypes: ["images"],
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
        });

        if (result.canceled) return null;

        return result.assets[0].uri;
    }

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

    if (result.canceled) return null;

    return result.assets[0].uri;
}

export async function pickImages(
    limit = 6
): Promise<string[]> {
    const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) return [];

    const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsMultipleSelection: true,
        selectionLimit: limit,
        quality: 0.8,
    });

    if (result.canceled) return [];

    return result.assets.map((a) => a.uri);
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

    return result.assets[0].uri;
}