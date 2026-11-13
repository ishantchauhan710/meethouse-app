import { getAuth } from "@react-native-firebase/auth";
import {
  deleteObject,
  getDownloadURL,
  getStorage,
  putFile,
  ref,
} from "@react-native-firebase/storage";
import { nanoid } from "nanoid/non-secure";

const ALLOWED_IMAGE_EXTENSIONS = ["jpg", "jpeg", "png", "webp"];

export async function uploadProfilePhoto(
    userId: string,
    uri: string
): Promise<string> {
    const uid = getAuth().currentUser?.uid;

    if (!uid || uid !== userId) {
        throw new Error("Unauthorized.");
    }

    const lastSegment = uri.split("/").pop() ?? "";
    const dotIndex = lastSegment.lastIndexOf(".");
    const extension = dotIndex >= 0
        ? lastSegment.slice(dotIndex + 1).split("?")[0].toLowerCase()
        : "jpg";

    if (!ALLOWED_IMAGE_EXTENSIONS.includes(extension)) {
        throw new Error("Unsupported image type.");
    }

    const storage = getStorage();

    const storageRef = ref(
        storage,
        `users/${userId}/profile/${nanoid()}.${extension}`
    );

    await putFile(storageRef, uri);

    return getDownloadURL(storageRef);
}

export async function uploadProfilePhotos(
    userId: string,
    uris: string[]
): Promise<string[]> {
    if (!uris.length) {
        return [];
    }

    return Promise.all(
        uris.map((uri) =>
            uploadProfilePhoto(userId, uri)
        )
    );
}

export async function deleteProfilePhoto(
    downloadUrl: string
): Promise<void> {
    const uid = getAuth().currentUser?.uid;

    if (!uid) {
        throw new Error("User is not authenticated.");
    }

    const match = downloadUrl.match(/\/o\/([^?]+)/);

    if (!match) {
        throw new Error("Invalid file URL.");
    }

    let path: string;

    try {
        path = decodeURIComponent(match[1]);
    } catch {
        throw new Error("Invalid file URL.");
    }

    if (!path.startsWith(`users/${uid}/`)) {
        throw new Error("Unauthorized.");
    }

    const storage = getStorage();

    await deleteObject(
        ref(storage, downloadUrl)
    );
}
