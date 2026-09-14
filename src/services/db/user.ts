import {
  arrayRemove,
  arrayUnion,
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
import { USERS } from "@/src/temp/users2";
import { getAuth } from "@react-native-firebase/auth";
import { User } from "../../types/db";

const db = getFirestore();

export const USERS_COLLECTION = "users";

// In-memory cache
const userCache = new Map<string, User>();

export async function getUser(
  id: string,
  isBot: boolean
): Promise<User | null> {

  console.log("getUser", id);
  console.log("isBot", isBot);
  if (isBot) {
    let data = USERS.find(user => user.user.id === id);
    if (!data) {
      return null;
    }
    let user: User = {
      id: data.user.id,
      uid: data.user.uid,
      displayName: data.user.displayName,
      age: data.user.age,
      dateOfBirth: new Date().toISOString(), // TODO
      bio: data.user.bio,
      interests: data.user.interests,
      lookingFor: ['Cafe'], // TODO
      gender: 'Female', /// TODO
      occupation: data.user.occupation,
      profilePictureUrl: data.user.profilePictureUrl,
      profilePictureUrls: data.user.profilePictureUrls,
      email: data.user.email,
      phoneNumber: undefined,
      fcmToken: undefined,
      accountStatus: 'active', // TODO
      emailVerified: data.user.emailVerified,
      accountVerified: data.user.accountVerified,
      profileCompleted: data.user.profileCompleted,
      religiousBelief: ['Christianity'], // TODO
      zodiac: 'Aries', // TODO
      languages: ['English'], // TODO
      vibes: ['Fun'], // TODO
    }
    return user
  }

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

export async function blockUser(
  targetUserId: string
): Promise<void> {
  const uid = getAuth().currentUser?.uid;

  if (!uid) {
    throw new Error("User is not authenticated.");
  }

  if (uid === targetUserId) {
    throw new Error("You cannot block yourself.");
  }

  await updateDoc(
    doc(db, USERS_COLLECTION, uid),
    {
      blockedUserIds: arrayUnion(targetUserId),
      updatedAt: serverTimestamp(),
    }
  );

  const currentUser =
    useUserStore.getState().user;

  const blockedUserIds = [
    ...new Set([
      ...(currentUser?.blockedUserIds ?? []),
      targetUserId,
    ]),
  ];

  // Update Zustand
  useUserStore.getState().updateUser({
    blockedUserIds,
  });

  // Update repository cache
  const cached = userCache.get(uid);

  if (cached) {
    userCache.set(uid, {
      ...cached,
      blockedUserIds,
    });
  }
}
export async function unblockUser(
  targetUserId: string
): Promise<void> {
  const uid = getAuth().currentUser?.uid;

  if (!uid) {
    throw new Error("User is not authenticated.");
  }

  await updateDoc(
    doc(db, USERS_COLLECTION, uid),
    {
      blockedUserIds: arrayRemove(targetUserId),
      updatedAt: serverTimestamp(),
    }
  );

  const cached = userCache.get(uid);

  if (cached) {
    userCache.set(uid, {
      ...cached,
      blockedUserIds: (
        cached.blockedUserIds ?? []
      ).filter(id => id !== targetUserId),
    });
  }

  const currentUser =
    useUserStore.getState().user;

  if (currentUser) {
    useUserStore.getState().updateUser({
      blockedUserIds: (
        currentUser.blockedUserIds ?? []
      ).filter(id => id !== targetUserId),
    });
  }
}

export function isUserBlocked(
  targetUserId: string
): boolean {
  return (
    useUserStore
      .getState()
      .user
      ?.blockedUserIds
      ?.includes(targetUserId) ?? false
  );
}

export async function getBlockedUsers(): Promise<User[]> {
  const blockedUserIds =
    useUserStore.getState().user?.blockedUserIds ?? [];

  if (blockedUserIds.length === 0) {
    return [];
  }

  const users = await getUsersByIds(blockedUserIds);

  return blockedUserIds
    .map(id => users.get(id))
    .filter((user): user is User => user !== undefined);
}

export async function archiveChat(
  chatId: string
): Promise<void> {
  const uid = getAuth().currentUser?.uid;

  if (!uid) {
    throw new Error("User is not authenticated.");
  }

  await updateDoc(
    doc(db, USERS_COLLECTION, uid),
    {
      archivedChatIds: arrayUnion(chatId),
      updatedAt: serverTimestamp(),
    }
  );

  const currentUser =
    useUserStore.getState().user;

  const archivedChatIds = [
    ...new Set([
      ...(currentUser?.archivedChatIds ?? []),
      chatId,
    ]),
  ];

  // Update Zustand
  useUserStore.getState().updateUser({
    archivedChatIds,
  });

  // Update repository cache
  const cached = userCache.get(uid);

  if (cached) {
    userCache.set(uid, {
      ...cached,
      archivedChatIds,
    });
  }
}

export async function unarchiveChat(
  chatId: string
): Promise<void> {
  const uid = getAuth().currentUser?.uid;

  if (!uid) {
    throw new Error("User is not authenticated.");
  }

  await updateDoc(
    doc(db, USERS_COLLECTION, uid),
    {
      archivedChatIds: arrayRemove(chatId),
      updatedAt: serverTimestamp(),
    }
  );

  const currentUser =
    useUserStore.getState().user;

  const archivedChatIds = (
    currentUser?.archivedChatIds ?? []
  ).filter(id => id !== chatId);

  // Update Zustand
  useUserStore.getState().updateUser({
    archivedChatIds,
  });

  // Update repository cache
  const cached = userCache.get(uid);

  if (cached) {
    userCache.set(uid, {
      ...cached,
      archivedChatIds,
    });
  }
}

export function isChatArchived(
  chatId: string
): boolean {
  return (
    useUserStore
      .getState()
      .user
      ?.archivedChatIds
      ?.includes(chatId) ?? false
  );
}