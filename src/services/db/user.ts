import {
  collection,
  doc,
  documentId,
  getDoc,
  getDocs,
  getFirestore,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "@react-native-firebase/firestore";

import { useUserStore } from "@/src/store/user";
import { User } from "../../types/db";

const db = getFirestore();

const USERS_COLLECTION = "users";

// In-memory cache
const userCache = new Map<string, User>();

export async function getUser(
  id: string
): Promise<User | null> {
  const cached = userCache.get(id);
  if (cached) {
    return cached;
  }

  const snapshot = await getDoc(
    doc(db, USERS_COLLECTION, id)
  );

  if (!snapshot.exists()) {
    return null;
  }

  const user = snapshot.data() as User;

  userCache.set(id, user);

  return user;
}

export async function getUsersByIds(
  ids: string[]
): Promise<Map<string, User>> {
  const users = new Map<string, User>();

  const uniqueIds = [...new Set(ids)];

  // Already cached
  const missingIds: string[] = [];

  for (const id of uniqueIds) {
    const cached = userCache.get(id);

    if (cached) {
      users.set(id, cached);
    } else {
      missingIds.push(id);
    }
  }

  // Firestore "in" supports up to 10 IDs
  for (let i = 0; i < missingIds.length; i += 10) {
    const chunk = missingIds.slice(i, i + 10);

    const snapshot = await getDocs(
      query(
        collection(db, USERS_COLLECTION),
        where(documentId(), "in", chunk)
      )
    );

    snapshot.forEach((doc) => {
      const user = doc.data() as User;

      userCache.set(doc.id, user);
      users.set(doc.id, user);
    });
  }

  return users;
}

export async function createUser(
  user: Omit<User, "uid" | "createdAt" | "updatedAt">
): Promise<User> {
  await setDoc(
    doc(db, USERS_COLLECTION, user.id),
    {
      ...user,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }
  );

  userCache.set(user.id, user as User);

  return user;
}

export async function updateUser(
  id: string,
  data: Partial<Omit<User, "id" | "createdAt" | "updatedAt">>
): Promise<void> {
  await updateDoc(
    doc(db, USERS_COLLECTION, id),
    {
      ...data,
      updatedAt: serverTimestamp(),
    }
  );

  // Update repository cache
  const cached = userCache.get(id);

  if (cached) {
    userCache.set(id, {
      ...cached,
      ...data,
    });
  }

  // Update Zustand store
  useUserStore.getState().updateUser(data);
}


export async function userExists(
  id: string
): Promise<boolean> {
  if (userCache.has(id)) {
    return true;
  }

  const snapshot = await getDoc(
    doc(db, USERS_COLLECTION, id)
  );

  return snapshot.exists();
}

export function clearUserCache() {
  userCache.clear();
}

export function removeUserFromCache(id: string) {
  userCache.delete(id);
}