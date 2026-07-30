import {
    getDownloadURL,
    getStorage,
    ref,
    uploadBytes,
} from "@react-native-firebase/storage";
import { nanoid } from "nanoid/non-secure";

export async function uploadProfilePhoto(
  userId: string,
  uri: string
): Promise<string> {
  const storage = getStorage();

  const extension = uri.split(".").pop() ?? "jpg";

  const storageRef = ref(
    storage,
    `users/${userId}/${nanoid()}.${extension}`
  );

  const response = await fetch(uri); // global fetch
  const blob = await response.blob();

  await uploadBytes(storageRef, blob);

  return await getDownloadURL(storageRef);
}