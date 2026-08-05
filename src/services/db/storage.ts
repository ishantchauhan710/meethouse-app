import {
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

  const extension = uri.split(".").pop() ?? "jpg";

  const storageRef = ref(
    storage,
    `users/${userId}/${nanoid()}.${extension}`
  );

  await putFile(storageRef, uri);

  return await getDownloadURL(storageRef);
}