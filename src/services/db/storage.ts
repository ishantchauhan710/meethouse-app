import {
  deleteObject,
  getDownloadURL,
  getStorage,
  putFile,
  ref,
} from "@react-native-firebase/storage";
import { nanoid } from "nanoid/non-secure";

export async function uploadProfilePhoto(
    userId: string,
    uri: string
): Promise<string> {
    const storage = getStorage();

    const extension =
        uri.split(".").pop()?.split("?")[0] ?? "jpg";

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
    const storage = getStorage();

    await deleteObject(
        ref(storage, downloadUrl)
    );
}