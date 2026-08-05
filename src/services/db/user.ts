import {
  doc,
  getDoc,
  getFirestore,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "@react-native-firebase/firestore";
import { User } from "../../types/db";

const USERS_COLLECTION = "users";

export async function getUser(
  id: string
): Promise<User | null> {
  const snapshot = await getDoc(
    doc(getFirestore(), USERS_COLLECTION, id)
  );

  if (!snapshot.exists()) {
    return null;
  }

  return snapshot.data() as User;
}

export async function createUser(
  user: Omit<User, "createdAt" | "updatedAt">
): Promise<User> {
  await setDoc(
    doc(getFirestore(), USERS_COLLECTION, user.id),
    {
      ...user,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }
  );

  return user;
}

export async function updateUser(
  id: string,
  data: Partial<Omit<User, "id" | "createdAt" | "updatedAt">>
): Promise<void> {
  await updateDoc(
    doc(getFirestore(), USERS_COLLECTION, id),
    {
      ...data,
      updatedAt: serverTimestamp(),
    }
  );
}

export async function userExists(
  id: string
): Promise<boolean> {
  const snapshot = await getDoc(
    doc(getFirestore(), USERS_COLLECTION, id)
  );

  return snapshot.exists();
}