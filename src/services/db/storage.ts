import {
  deleteObject,
  getDownloadURL,
  getStorage,
  putFile,
  ref,
} from "@react-native-firebase/storage";
import { nanoid } from "nanoid/non-secure";

import { requireOwner, requireSignedInUser } from "./authGuard";

const ALLOWED_IMAGE_EXTENSIONS = ["jpg", "jpeg", "png", "webp"];

// Uploads a profile photo to the caller's own storage folder.
// Only image extensions are accepted, and the stored name is a
// random id so uploads never overwrite each other.
export async function uploadProfilePhoto(
    userId: string,
    uri: string
): Promise<string> {
    requireOwner(userId);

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

// Deletes a profile photo. The URL's storage path must sit inside
// the caller's own folder, so nobody can delete another user's photo.
export async function deleteProfilePhoto(
    downloadUrl: string
): Promise<void> {
    const uid = requireSignedInUser().uid;

    const urlMatch = downloadUrl.match(/\/o\/([^?]+)/);

    if (!urlMatch) {
        throw new Error("Invalid file URL.");
    }

    let path: string;

    try {
        path = decodeURIComponent(urlMatch[1]);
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
